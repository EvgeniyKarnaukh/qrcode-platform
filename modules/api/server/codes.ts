import "server-only";
import { getCodeStats } from "@/modules/analytics/server";
import { creditBalance } from "@/modules/billing/server";
import { createCodesFromCredits } from "@/modules/bulk/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import {
  getCodeById,
  getOwnedCodes,
  listCodesInBatch,
  listCodesPage,
  shortLinkFor,
  updateOwnedCode,
  type Code,
} from "@/modules/codes/server";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import { screenDestination } from "@/modules/safety/server";
import {
  decodeCursor,
  idempotencyKey,
  encodeCursor,
  parseCreateBody,
  parseLimit,
  parseUpdateBody,
} from "../domain/api.ts";
import { apiError, apiJson, readJson, type ApiCaller } from "./request.ts";

const siteOrigin = () => optionalEnv("SITE_URL") ?? "https://lifetimeqrcode.com";
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

/** Public status names. "paused" = stopped by abuse review (ADR 0007). */
const STATUS: Record<string, string> = {
  active: "active",
  archived: "archived",
  blocked: "paused",
  refunded: "refunded",
  disputed: "disputed",
};

/** A code as the API shows it. `working` tells whether scanning it opens the link now. */
export function serializeCode(code: Code) {
  return {
    id: code.id,
    object: "code",
    short_link: shortLinkFor(siteOrigin(), code),
    name: code.contentType === "page" ? code.name ?? code.slug : code.name,
    type: code.contentType,
    destination: code.contentType === "page" ? null : code.destination,
    status: STATUS[code.status] ?? code.status,
    working: code.status === "active" || code.status === "archived",
    client_id: code.clientId,
    scan_counting: code.analyticsEnabled,
    created_at: code.createdAt,
    updated_at: code.updatedAt,
  };
}

export async function getAccount(caller: ApiCaller): Promise<Response> {
  const credits = await creditBalance(caller.accountId);
  return apiJson(
    {
      object: "account",
      code_credits: credits,
      requests_today: caller.used,
      requests_per_day: caller.limit,
    },
    caller,
  );
}

export async function listCodes(caller: ApiCaller, url: URL): Promise<Response> {
  const limit = parseLimit(url.searchParams.get("limit"));
  const cursor = decodeCursor(url.searchParams.get("cursor"));
  const clientParam = url.searchParams.get("client_id");
  const archived = url.searchParams.get("include_archived");
  if (limit === null || cursor === "invalid" || (clientParam && clientParam !== "none" && !isUuid(clientParam))) {
    return apiError("invalid_request", caller);
  }
  if (archived !== null && archived !== "true" && archived !== "false") return apiError("invalid_request", caller);
  const page = await listCodesPage(caller.accountId, {
    limit: limit + 1,
    after: cursor,
    clientId: clientParam === "none" ? null : clientParam || undefined,
    includeArchived: archived !== "false",
  });
  const items = page.slice(0, limit);
  const last = items.at(-1);
  return apiJson(
    {
      object: "list",
      data: items.map(serializeCode),
      has_more: page.length > limit,
      next_cursor: page.length > limit && last ? encodeCursor({ createdAt: last.createdAt, id: last.id }) : null,
    },
    caller,
  );
}

export async function getCode(caller: ApiCaller, id: string): Promise<Response> {
  if (!isUuid(id)) return apiError("not_found", caller);
  const code = await getCodeById(id);
  if (!code || code.ownerId !== caller.accountId || code.status === "pending_payment") return apiError("not_found", caller);
  return apiJson(serializeCode(code), caller);
}

/**
 * Makes permanent codes from the account's credits, all or nothing: one bad or unsafe
 * link, or too few credits, and nothing is made or spent.
 */
export async function createCodes(caller: ApiCaller, request: Request): Promise<Response> {
  const key = idempotencyKey(request.headers.get("idempotency-key"));
  if (key === "invalid") return apiError("invalid_request", caller);
  const items = parseCreateBody(await readJson(request));
  if (!items) return apiError("invalid_request", caller);

  if (key) {
    const db = serviceSupabase();
    const { error: reserveError } = await db.from("api_idempotency").insert({ account_id: caller.accountId, key });
    if (reserveError?.code === "23505") {
      const { data } = await db
        .from("api_idempotency")
        .select("batch_id")
        .eq("account_id", caller.accountId)
        .eq("key", key)
        .maybeSingle<{ batch_id: string | null }>();
      if (!data?.batch_id) return apiError("idempotency_conflict", caller);
      const codes = await listCodesInBatch(caller.accountId, data.batch_id);
      return apiJson({ object: "list", data: codes.map(serializeCode), has_more: false, next_cursor: null }, caller, 201);
    }
    if (reserveError) throw new Error(`idempotency reserve failed: ${reserveError.message}`);
  }
  // A key that made nothing is released, so the client may retry it after fixing the request.
  const release = async () => {
    if (key) await serviceSupabase().from("api_idempotency").delete().eq("account_id", caller.accountId).eq("key", key).is("batch_id", null);
  };
  const response = await createChecked(caller, items, key);
  if (response.status !== 201) await release();
  return response;
}

async function createChecked(caller: ApiCaller, items: { destination: string; name: string | null }[], key: string | null): Promise<Response> {
  const problems: { index: number; issue: string }[] = [];
  const clean = items.map((item, index) => {
    const issue = getDestinationIssue(item.destination);
    if (issue) problems.push({ index, issue });
    return { destination: normalizeHttpUrl(item.destination), name: normalizeName(item.name ?? "") };
  });
  if (problems.length > 0) return apiError("invalid_request", caller, { problems });

  const unique = [...new Set(clean.map((c) => c.destination))];
  const unsafe = new Set<string>();
  for (let i = 0; i < unique.length; i += 8) {
    const slice = unique.slice(i, i + 8);
    const results = await Promise.all(slice.map((u) => screenDestination(u, "bulk")));
    results.forEach((r, j) => {
      if (!r.allowed) unsafe.add(slice[j]);
    });
  }
  if (unsafe.size > 0) {
    const flagged = clean.flatMap((c, index) => (unsafe.has(c.destination) ? [{ index, issue: "unsafe" }] : []));
    return apiError("unsafe_destination", caller, { problems: flagged });
  }

  const result = await createCodesFromCredits(caller.accountId, clean);
  if (result.ok && key) {
    await serviceSupabase().from("api_idempotency").update({ batch_id: result.batchId }).eq("account_id", caller.accountId).eq("key", key);
  }
  if (!result.ok) {
    if (result.reason === "not-enough-credits") {
      return apiError("not_enough_credits", caller, { balance: result.balance, needed: result.needed });
    }
    return apiError("invalid_request", caller);
  }
  const codes = await listCodesInBatch(caller.accountId, result.batchId);
  return apiJson({ object: "list", data: codes.map(serializeCode), has_more: false, next_cursor: null }, caller, 201);
}

export async function updateCode(caller: ApiCaller, id: string, request: Request): Promise<Response> {
  if (!isUuid(id)) return apiError("not_found", caller);
  const change = parseUpdateBody(await readJson(request));
  if (!change) return apiError("invalid_request", caller);
  const [existing] = await getOwnedCodes(caller.accountId, [id]);
  if (!existing) return apiError("not_found", caller);
  if (existing.status !== "active" && existing.status !== "archived") return apiError("conflict", caller);

  const status = change.archived === undefined ? existing.status : change.archived ? "archived" : "active";
  let latest: Code | null;
  if (change.destination !== undefined || change.name !== undefined) {
    if (existing.contentType !== "url" && change.destination !== undefined) return apiError("invalid_request", caller);
    let destination = existing.destination;
    if (change.destination !== undefined) {
      const issue = getDestinationIssue(change.destination);
      if (issue) return apiError("invalid_request", caller, { problems: [{ field: "destination", issue }] });
      destination = normalizeHttpUrl(change.destination);
      if (!(await screenDestination(destination, "edit", id)).allowed) return apiError("unsafe_destination", caller);
    }
    const name = change.name !== undefined ? normalizeName(change.name ?? "") : existing.name;
    // One write, so the change is all or nothing.
    latest = await updateOwnedCode(caller.accountId, id, { destination, name, status });
  } else {
    latest = await updateOwnedCode(caller.accountId, id, { status });
  }
  if (!latest) return apiError("conflict", caller);
  return apiJson(serializeCode(latest), caller);
}

export async function getScans(caller: ApiCaller, id: string, url: URL): Promise<Response> {
  if (!isUuid(id)) return apiError("not_found", caller);
  const days = url.searchParams.get("days") ?? "30";
  if (days !== "7" && days !== "30" && days !== "90") return apiError("invalid_request", caller);
  const result = await getCodeStats(caller.accountId, id, Number(days) as 7 | 30 | 90);
  if (!result) return apiError("not_found", caller);
  const { stats } = result;
  return apiJson(
    {
      object: "scan_stats",
      code_id: id,
      from: stats.from,
      to: stats.to,
      timezone: "UTC",
      total: stats.total,
      by_day: stats.byDay,
      by_country: stats.byCountry,
      by_device: stats.byDevice,
      by_os: stats.byOs,
    },
    caller,
  );
}
