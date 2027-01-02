import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { storeDesign } from "@/modules/files/server";
import { NO_OWNER, type CodeStatus, type ContentType, type RedirectRecord } from "@/modules/redirect";
import { syncEdge, syncEdgeMany } from "./edge-jobs.ts";
import { inChunks } from "../domain/chunks.ts";
import { createRandomSlug } from "../domain/slug.ts";

/** A code row as the app uses it. `pending_payment` exists only in the database. */
export interface Code {
  id: string;
  slug: string;
  ownerId: string | null;
  name: string | null;
  contentType: ContentType;
  destination: string | null;
  status: CodeStatus | "pending_payment";
  paidAt: string | null;
  /** Design of the QR picture as stored; to show it, loadDesigns from files, then parseQrStyle from qr-render. */
  style: unknown;
  /** Owner's switch for scan counting (ADR 0008). The code works the same either way. */
  analyticsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  /** Codes made together (bulk create, CSV import) share one batch id. */
  batchId: string | null;
  /** Agency client this code is grouped under (ADR 0010). A label only: never affects the redirect. */
  clientId: string | null;
  /** Customer domain in the printed address (ADR 0015); null = ltqr.net, which always works too. */
  linkHost: string | null;
  /** Customer domains it was given before: printed pictures may still carry them. */
  pastLinkHosts: string[];
}

export interface CodeRow {
  id: string;
  slug: string;
  owner_id: string | null;
  name: string | null;
  content_type: ContentType;
  destination: string | null;
  status: Code["status"];
  paid_at: string | null;
  style: unknown;
  analytics_enabled: boolean;
  created_at: string;
  updated_at: string;
  batch_id: string | null;
  client_id?: string | null;
  link_host?: string | null;
  past_link_hosts?: string[] | null;
}

export const COLUMNS =
  "id, slug, owner_id, name, content_type, destination, status, paid_at, style, analytics_enabled, created_at, updated_at, batch_id, client_id, link_host, past_link_hosts";

export function fromRow(row: CodeRow): Code {
  return {
    id: row.id,
    slug: row.slug,
    ownerId: row.owner_id,
    name: row.name,
    contentType: row.content_type,
    destination: row.destination,
    status: row.status,
    paidAt: row.paid_at,
    style: row.style,
    analyticsEnabled: row.analytics_enabled ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    batchId: row.batch_id,
    clientId: row.client_id ?? null,
    linkHost: row.link_host ?? null,
    pastLinkHosts: row.past_link_hosts ?? [],
  };
}

/**
 * What the edge redirect layer needs. Unpaid codes never get a record, so they never resolve.
 * A paid code whose owner deleted their account does: people still scan it from print (ADR 0003).
 */
export function toRedirectRecord(code: Code): RedirectRecord | null {
  if (code.status === "pending_payment") return null;
  const hosts = [...new Set([...(code.linkHost ? [code.linkHost] : []), ...code.pastLinkHosts])];
  return {
    v: 1,
    codeId: code.id,
    ownerId: code.ownerId ?? NO_OWNER,
    status: code.status,
    contentType: code.contentType,
    destination: code.destination,
    updatedAt: code.updatedAt,
    // Only written when off, so records of codes that count scans stay as before.
    ...(code.analyticsEnabled === false ? { analytics: false as const } : {}),
    ...(hosts.length ? { hosts } : {}),
  };
}

/** Reserves a random slug for a code that is waiting for payment. */
export async function createPendingCode(input: {
  destination: string;
  name: string | null;
  style?: object | null;
  /** Non-link codes open a hosted page (ADR 0012). Default: a plain link. */
  contentType?: ContentType;
}): Promise<Code> {
  const db = serviceSupabase();
  const style = await storeDesign(input.style);
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await db
      .from("codes")
      .insert({
        slug: createRandomSlug(),
        destination: input.destination,
        name: input.name,
        style,
        content_type: input.contentType ?? "url",
      })
      .select(COLUMNS)
      .single<CodeRow>();
    if (data) return fromRow(data);
    if (error?.code !== "23505") throw new Error(`create code failed: ${error?.message}`);
  }
  throw new Error("create code failed: no free slug after 5 attempts");
}

/**
 * Reserves slugs for several codes at once (bulk create, CSV import), in input order.
 * They stay `pending_payment`, so they never resolve, until activatePaidCodes.
 */
export async function createPendingCodes(
  items: { destination: string; name: string | null; style?: object | null; contentType?: ContentType }[],
  batchId: string,
): Promise<Code[]> {
  if (items.length === 0) return [];
  const db = serviceSupabase();
  const styles: (object | null)[] = [];
  for (const item of items) styles.push(await storeDesign(item.style));
  for (let attempt = 0; attempt < 5; attempt++) {
    const rows = items.map((item, index) => ({
      slug: createRandomSlug(),
      destination: item.destination,
      name: item.name,
      style: styles[index],
      content_type: item.contentType ?? "url",
      batch_id: batchId,
      batch_position: index + 1,
    }));
    if (new Set(rows.map((r) => r.slug)).size !== rows.length) continue;
    const { data, error } = await db.from("codes").insert(rows).select(COLUMNS).returns<CodeRow[]>();
    if (data && !error) {
      const bySlug = new Map(data.map((row) => [row.slug, fromRow(row)]));
      return rows.map((r) => bySlug.get(r.slug)!);
    }
    if (error?.code !== "23505") throw new Error(`create codes failed: ${error?.message}`);
  }
  throw new Error("create codes failed: no free slugs after 5 attempts");
}

/**
 * Turns on codes paid with credits. Safe to call again: codes already active are
 * left as they are. Returns the codes that are now working, in no particular order.
 */
export async function activatePaidCodes(codeIds: string[], ownerId: string): Promise<Code[]> {
  const codes: Code[] = [];
  const paidAt = new Date().toISOString();
  try {
    await inChunks(codeIds, async (ids) => {
      const { data, error } = await serviceSupabase()
        .from("codes")
        .update({ status: "active", owner_id: ownerId, paid_at: paidAt })
        .in("id", ids)
        .eq("status", "pending_payment")
        .select(COLUMNS)
        .returns<CodeRow[]>();
      if (error) throw new Error(`activate codes failed: ${error.message}`);
      codes.push(...(data ?? []).map(fromRow));
      return [];
    });
  } finally {
    // Whatever was turned on reaches the edge, even if a later part failed.
    await syncEdgeMany(codes);
  }
  return codes;
}

/** The database returns at most this many rows per request (max_rows in supabase/config.toml). */
const PAGE = 1000;

/** Reads every page of a query, so accounts with more than 1,000 codes never get a cut-off list. */
async function readAllPages(
  what: string,
  page: (from: number, to: number) => PromiseLike<{ data: CodeRow[] | null; error: { message: string } | null }>,
): Promise<Code[]> {
  const rows: CodeRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw new Error(`${what} failed: ${error.message}`);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return rows.map(fromRow);
  }
}

/** The owner's codes from one bulk create, in the order they were made. */
export async function listCodesInBatch(ownerId: string, batchId: string): Promise<Code[]> {
  return readAllPages("list batch", (from, to) =>
    serviceSupabase()
      .from("codes")
      .select(COLUMNS)
      .eq("owner_id", ownerId)
      .eq("batch_id", batchId)
      .neq("status", "pending_payment")
      .order("batch_position", { ascending: true })
      .order("id")
      .range(from, to)
      .returns<CodeRow[]>(),
  );
}

export interface CodeBatch {
  batchId: string;
  createdAt: string;
  count: number;
}

/** The account's latest lists of two or more codes, newest first, to download them again. */
export async function listRecentBatches(ownerId: string, limit = 10): Promise<CodeBatch[]> {
  const db = serviceSupabase();
  // Every list of two or more codes has exactly one code in position 2.
  const { data, error } = await db
    .from("codes")
    .select("batch_id, created_at")
    .eq("owner_id", ownerId)
    .not("batch_id", "is", null)
    .eq("batch_position", 2)
    .neq("status", "pending_payment")
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<{ batch_id: string; created_at: string }[]>();
  if (error) throw new Error(`list batches failed: ${error.message}`);
  return Promise.all(
    (data ?? []).map(async (row) => ({
      batchId: row.batch_id,
      createdAt: row.created_at,
      count: await countCodesInBatch(ownerId, row.batch_id),
    })),
  );
}

export async function countCodesInBatch(ownerId: string, batchId: string): Promise<number> {
  const { count, error } = await serviceSupabase()
    .from("codes")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", ownerId)
    .eq("batch_id", batchId)
    .neq("status", "pending_payment");
  if (error) throw new Error(`count batch failed: ${error.message}`);
  return count ?? 0;
}

/**
 * Codes reserved for credits that were never turned on, of any account: normally none.
 * The caller asks billing which of them were paid (a request cut off midway).
 */
export async function unfinishedBatchCodeIds(): Promise<string[]> {
  const ids: string[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await serviceSupabase()
      .from("codes")
      .select("id")
      .is("owner_id", null)
      .not("batch_id", "is", null)
      .eq("status", "pending_payment")
      .order("id")
      .range(from, from + PAGE - 1)
      .returns<{ id: string }[]>();
    if (error) throw new Error(`read pending codes failed: ${error.message}`);
    ids.push(...(data ?? []).map((r) => r.id));
    if (!data || data.length < PAGE) return ids;
  }
}

/** Throws when Supabase cannot answer, like getCodeBySlug. */
export async function getCodeById(id: string): Promise<Code | null> {
  const { data, error } = await serviceSupabase().from("codes").select(COLUMNS).eq("id", id).maybeSingle<CodeRow>();
  if (error) throw new Error(`read code failed: ${error.message}`);
  return data ? fromRow(data) : null;
}

/** Throws when Supabase cannot answer, so callers never mistake an outage for "no such code". */
export async function getCodeBySlug(slug: string): Promise<Code | null> {
  const { data, error } = await serviceSupabase().from("codes").select(COLUMNS).eq("slug", slug).maybeSingle<CodeRow>();
  if (error) throw new Error(`read code ${slug} failed: ${error.message}`);
  return data ? fromRow(data) : null;
}

/**
 * Codes the owner sees in the dashboard, newest first. `clientId` narrows to one agency
 * client (`null` = codes without a client).
 */
export async function listCodesForOwner(ownerId: string, filter: { clientId?: string | null } = {}): Promise<Code[]> {
  return readAllPages("list codes", (from, to) => {
    let query = serviceSupabase()
      .from("codes")
      .select(COLUMNS)
      .eq("owner_id", ownerId)
      .neq("status", "pending_payment");
    if (filter.clientId === null) query = query.is("client_id", null);
    else if (filter.clientId) query = query.eq("client_id", filter.clientId);
    // Codes of one list share a creation time; their position keeps the list order.
    return query
      .order("created_at", { ascending: false })
      .order("batch_position", { ascending: false })
      .order("id")
      .range(from, to)
      .returns<CodeRow[]>();
  });
}

/** Turns a paid code on. Safe to call twice: the second call changes nothing. */
export async function activatePaidCode(codeId: string, ownerId: string): Promise<Code | null> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ status: "active", owner_id: ownerId, paid_at: new Date().toISOString() })
    .eq("id", codeId)
    .eq("status", "pending_payment")
    .select(COLUMNS)
    .maybeSingle<CodeRow>();
  if (error) throw new Error(`activate code failed: ${error.message}`);
  if (!data) return getCodeById(codeId);
  const code = fromRow(data);
  await syncEdge(code);
  return code;
}

type OwnerChange =
  | { destination: string; name: string | null }
  /** New content of a hosted-page code (ADR 0012); the type itself never changes. */
  | { destination: string; name: string | null; content_type: ContentType }
  | { status: "active" | "archived" }
  /** Picture only: no effect on where the code leads. */
  | { style: object | null }
  | { analytics_enabled: boolean }
  /** Link, name and archive state at once (public API PATCH, ADR 0011). */
  | { destination: string | null; name: string | null; status: "active" | "archived" }
  /** Agency client label (ADR 0010); the caller checks the client belongs to the account. */
  | { client_id: string | null }
  /** Address in the picture (ADR 0015); the caller checks the domain belongs to the account. */
  | { link_host: string | null };

/**
 * Changes made by the owner in the dashboard. Archive and unarchive only switch
 * between `active` and `archived`; both keep redirecting (ADR 0003).
 */
export async function updateOwnedCode(ownerId: string, codeId: string, change: OwnerChange, expectedType?: ContentType): Promise<Code | null> {
  const row = "style" in change ? { style: await storeDesign(change.style) } : change;
  let query = serviceSupabase()
    .from("codes")
    .update(row)
    .eq("id", codeId)
    .eq("owner_id", ownerId)
    .in("status", ["active", "archived"]);
  if(expectedType) query=query.eq("content_type",expectedType);
  const {data,error}=await query.select(COLUMNS).maybeSingle<CodeRow>();
  if (error) throw new Error(`update code failed: ${error.message}`);
  if (!data) return null;
  const code = fromRow(data);
  await syncEdge(code);
  return code;
}

/**
 * Refund or chargeback: the only billing events that stop a code (ADR 0003). A refund is final, so it
 * also replaces an abuse pause, and ending the pause cannot turn the code back on. A dispute leaves
 * the pause in place: winning it must not lift the pause.
 */
export async function stopCodeForPayment(codeId: string, status: "refunded" | "disputed"): Promise<void> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ status })
    .eq("id", codeId)
    .in("status", status === "refunded" ? ["active", "archived", "disputed", "blocked"] : ["active", "archived", "disputed"])
    .select(COLUMNS)
    .maybeSingle<CodeRow>();
  if (error) throw new Error(`stop code failed: ${error.message}`);
  if (data) await syncEdge(fromRow(data));
}

/** A dispute won by us turns the code back on. Throws if that failed, so the webhook is retried. */
export async function restoreDisputedCode(codeId: string): Promise<void> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ status: "active" })
    .eq("id", codeId)
    .eq("status", "disputed")
    .select(COLUMNS)
    .maybeSingle<CodeRow>();
  if (error) throw new Error(`restore code failed: ${error.message}`);
  if (data) await syncEdge(fromRow(data));
}

/**
 * Gives a code to another account for good (accepted code transfer, ADR 0010). Only an
 * `active` or `archived` code still owned by `fromOwnerId` moves; its client label is
 * cleared because clients belong to the old account. The edge record gets the new owner,
 * and the code keeps redirecting throughout (ADR 0003). Returns null when nothing moved.
 */
export async function transferCodeOwnership(codeId: string, fromOwnerId: string, toOwnerId: string): Promise<Code | null> {
  if (fromOwnerId === toOwnerId) return null;
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ owner_id: toOwnerId, client_id: null })
    .eq("id", codeId)
    .eq("owner_id", fromOwnerId)
    .in("status", ["active", "archived"])
    .select(COLUMNS)
    .maybeSingle<CodeRow>();
  if (error) throw new Error(`transfer code failed: ${error.message}`);
  if (!data) return null;
  const code = fromRow(data);
  await syncEdge(code);
  return code;
}

/** How many of the account's codes carry each client label (for the clients list). */
export async function countCodesByClient(ownerId: string): Promise<Map<string, number>> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .select("client_id")
    .eq("owner_id", ownerId)
    .not("client_id", "is", null)
    .neq("status", "pending_payment")
    .returns<{ client_id: string }[]>();
  if (error) throw new Error(`count codes by client failed: ${error.message}`);
  const counts = new Map<string, number>();
  for (const row of data ?? []) counts.set(row.client_id, (counts.get(row.client_id) ?? 0) + 1);
  return counts;
}

/**
 * One page of the owner's working codes, newest first, for the public API. `after` is the
 * last code of the previous page. Archived codes are included unless asked otherwise.
 */
export async function listCodesPage(
  ownerId: string,
  options: { limit: number; after?: { createdAt: string; id: string } | null; clientId?: string | null; includeArchived?: boolean },
): Promise<Code[]> {
  let query = serviceSupabase()
    .from("codes")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .neq("status", "pending_payment");
  if (options.includeArchived === false) query = query.neq("status", "archived");
  if (options.clientId === null) query = query.is("client_id", null);
  else if (options.clientId) query = query.eq("client_id", options.clientId);
  if (options.after) {
    const { createdAt, id } = options.after;
    query = query.or(`created_at.lt."${createdAt}",and(created_at.eq."${createdAt}",id.lt.${id})`);
  }
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(options.limit)
    .returns<CodeRow[]>();
  if (error) throw new Error(`list codes page failed: ${error.message}`);
  return (data ?? []).map(fromRow);
}

/** The owner's codes with the given ids (any order); others are left out. */
export async function getOwnedCodes(ownerId: string, ids: string[]): Promise<Code[]> {
  if (ids.length === 0) return [];
  const { data, error } = await serviceSupabase()
    .from("codes")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .in("id", ids)
    .neq("status", "pending_payment")
    .returns<CodeRow[]>();
  if (error) throw new Error(`read codes failed: ${error.message}`);
  return (data ?? []).map(fromRow);
}

/** Atomically retain the old URL and reserve the page before changing the edge record. */
export async function switchOwnedCodeToPage(ownerId:string, codeId:string, content:object):Promise<boolean>{
  const {data,error}=await serviceSupabase().rpc("switch_code_to_page",{p_code:codeId,p_account:ownerId,p_content:content});
  if(error) throw new Error("Page switch failed");
  if(!data) return false;
  const code=await getCodeById(codeId);
  if(code) await syncEdge(code);
  return true;
}

/** One transaction preserves the old scan destination on any failed save. */
export async function saveOwnedCodePurpose(accountId:string,userId:string,codeId:string,version:string|null,content:object,form:object|null,booking:object|null,payment:object|null){
  const {data,error}=await serviceSupabase().rpc("save_code_purpose",{p_account:accountId,p_user:userId,p_code:codeId,p_version:version,p_content:content,p_form:form,p_booking:booking,p_payment:payment});
  if(error)throw new Error("Purpose save failed");
  if(data&&!["conflict","image","denied"].includes(data)){const code=await getCodeById(codeId);if(code)await syncEdge(code);}
  return data as string|null;
}
export async function switchOwnedCodePurpose(accountId:string,userId:string,codeId:string,purpose:string,version:string|null){
  const {data,error}=await serviceSupabase().rpc("switch_code_purpose",{p_account:accountId,p_user:userId,p_code:codeId,p_purpose:purpose,p_version:version});
  if(error)throw new Error("Purpose switch failed");
  if(data&&!["denied","conflict"].includes(data)){const code=await getCodeById(codeId);if(code)await syncEdge(code);}
  return data as string|null;
}
