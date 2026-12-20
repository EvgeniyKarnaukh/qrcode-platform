import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import type { CodeStatus, ContentType, RedirectRecord } from "@/modules/redirect";
import { syncEdge } from "./edge-jobs.ts";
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
  /** Design of the QR picture as stored; read it with parseQrStyle from qr-render. */
  style: unknown;
  /** Owner's switch for scan counting (ADR 0008). The code works the same either way. */
  analyticsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  /** Codes made together (bulk create, CSV import) share one batch id. */
  batchId: string | null;
  /** Agency client this code is grouped under (ADR 0010). A label only: never affects the redirect. */
  clientId: string | null;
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
}

export const COLUMNS =
  "id, slug, owner_id, name, content_type, destination, status, paid_at, style, analytics_enabled, created_at, updated_at, batch_id, client_id";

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
  };
}

/** What the edge redirect layer needs. Unpaid codes never get a record, so they never resolve. */
export function toRedirectRecord(code: Code): RedirectRecord | null {
  if (code.status === "pending_payment" || !code.ownerId) return null;
  return {
    v: 1,
    codeId: code.id,
    ownerId: code.ownerId,
    status: code.status,
    contentType: code.contentType,
    destination: code.destination,
    updatedAt: code.updatedAt,
    // Only written when off, so records of codes that count scans stay as before.
    ...(code.analyticsEnabled === false ? { analytics: false as const } : {}),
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
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await db
      .from("codes")
      .insert({
        slug: createRandomSlug(),
        destination: input.destination,
        name: input.name,
        style: input.style ?? null,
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
  for (let attempt = 0; attempt < 5; attempt++) {
    const rows = items.map((item, index) => ({
      slug: createRandomSlug(),
      destination: item.destination,
      name: item.name,
      style: item.style ?? null,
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
  if (codeIds.length === 0) return [];
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ status: "active", owner_id: ownerId, paid_at: new Date().toISOString() })
    .in("id", codeIds)
    .eq("status", "pending_payment")
    .select(COLUMNS)
    .returns<CodeRow[]>();
  if (error) throw new Error(`activate codes failed: ${error.message}`);
  const codes = (data ?? []).map(fromRow);
  // KV writes in small groups: a big batch must not open 500 connections at once.
  for (let i = 0; i < codes.length; i += 10) {
    await Promise.all(codes.slice(i, i + 10).map(syncEdge));
  }
  return codes;
}

/** The owner's codes from one bulk create, in the order they were made. */
export async function listCodesInBatch(ownerId: string, batchId: string): Promise<Code[]> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .eq("batch_id", batchId)
    .neq("status", "pending_payment")
    .order("batch_position", { ascending: true })
    .returns<CodeRow[]>();
  if (error) throw new Error(`list batch failed: ${error.message}`);
  return (data ?? []).map(fromRow);
}

/** Owned codes still waiting for payment, among the given ids. */
export async function pendingCodeIds(codeIds: string[]): Promise<string[]> {
  if (codeIds.length === 0) return [];
  const { data, error } = await serviceSupabase()
    .from("codes")
    .select("id")
    .in("id", codeIds)
    .eq("status", "pending_payment")
    .returns<{ id: string }[]>();
  if (error) throw new Error(`read pending codes failed: ${error.message}`);
  return (data ?? []).map((r) => r.id);
}

export async function getCodeById(id: string): Promise<Code | null> {
  const { data } = await serviceSupabase().from("codes").select(COLUMNS).eq("id", id).maybeSingle<CodeRow>();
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
  let query = serviceSupabase()
    .from("codes")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .neq("status", "pending_payment");
  if (filter.clientId === null) query = query.is("client_id", null);
  else if (filter.clientId) query = query.eq("client_id", filter.clientId);
  const { data, error } = await query.order("created_at", { ascending: false }).returns<CodeRow[]>();
  if (error) throw new Error(`list codes failed: ${error.message}`);
  return (data ?? []).map(fromRow);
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
  | { destination: string; name: string | null; status: "active" | "archived" }
  /** Agency client label (ADR 0010); the caller checks the client belongs to the account. */
  | { client_id: string | null };

/**
 * Changes made by the owner in the dashboard. Archive and unarchive only switch
 * between `active` and `archived`; both keep redirecting (ADR 0003).
 */
export async function updateOwnedCode(ownerId: string, codeId: string, change: OwnerChange): Promise<Code | null> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update(change)
    .eq("id", codeId)
    .eq("owner_id", ownerId)
    .in("status", ["active", "archived"])
    .select(COLUMNS)
    .maybeSingle<CodeRow>();
  if (error) throw new Error(`update code failed: ${error.message}`);
  if (!data) return null;
  const code = fromRow(data);
  await syncEdge(code);
  return code;
}

/** Refund or chargeback: the only billing events that stop a code (ADR 0003). */
export async function stopCodeForPayment(codeId: string, status: "refunded" | "disputed"): Promise<void> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ status })
    .eq("id", codeId)
    .in("status", ["active", "archived", "disputed"])
    .select(COLUMNS)
    .maybeSingle<CodeRow>();
  if (error) throw new Error(`stop code failed: ${error.message}`);
  if (data) await syncEdge(fromRow(data));
}

/** A dispute won by us turns the code back on. */
export async function restoreDisputedCode(codeId: string): Promise<void> {
  const { data } = await serviceSupabase()
    .from("codes")
    .update({ status: "active" })
    .eq("id", codeId)
    .eq("status", "disputed")
    .select(COLUMNS)
    .maybeSingle<CodeRow>();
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
