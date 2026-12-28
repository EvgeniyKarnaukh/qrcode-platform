import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { syncEdge } from "./edge-jobs.ts";
import { COLUMNS, fromRow, type Code, type CodeRow as Row } from "./repository.ts";

/**
 * Abuse pause: the only reason a paid code stops apart from refunds and
 * chargebacks (ADR 0003). Only a working code can be paused. Returns the code
 * and the status it had, so a restore can put it back exactly; null if nothing changed.
 */
export async function pauseCodeForAbuse(
  codeId: string,
): Promise<{ code: Code; previousStatus: "active" | "archived"; edgeUpdated: boolean } | null> {
  const before = await getCodeForModeration(codeId);
  if (!before || (before.status !== "active" && before.status !== "archived")) return null;
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ status: "blocked" })
    .eq("id", codeId)
    .eq("status", before.status)
    .select(COLUMNS)
    .maybeSingle<Row>();
  if (error) throw new Error(`pause code failed: ${error.message}`);
  if (!data) return null;
  const code = fromRow(data);
  // If the edge copy is not updated the Worker keeps redirecting: the admin panel must show it.
  const edgeUpdated = await syncEdge(code);
  return { code, previousStatus: before.status, edgeUpdated };
}

/**
 * Ends an abuse pause. Only touches `blocked` codes, never refunded or disputed ones. A code whose
 * money went back during the pause goes to that status instead of working again.
 */
export async function restorePausedCode(codeId: string, to: "active" | "archived" | "refunded" | "disputed"): Promise<Code | null> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .update({ status: to })
    .eq("id", codeId)
    .eq("status", "blocked")
    .select(COLUMNS)
    .maybeSingle<Row>();
  if (error) throw new Error(`restore code failed: ${error.message}`);
  if (!data) return null;
  const code = fromRow(data);
  await syncEdge(code);
  return code;
}

export async function getCodeForModeration(codeId: string): Promise<Code | null> {
  const { data } = await serviceSupabase().from("codes").select(COLUMNS).eq("id", codeId).maybeSingle<Row>();
  return data ? fromRow(data) : null;
}

export interface AdminCodeQuery {
  search?: string;
  status?: Code["status"] | "all";
  ownerId?: string;
  limit?: number;
  offset?: number;
}

/** Codes for the admin panel. Search matches slug, name or destination. */
export async function listCodesForAdmin(query: AdminCodeQuery): Promise<{ codes: Code[]; total: number }> {
  const limit = Math.min(Math.max(query.limit ?? 50, 1), 200);
  const offset = Math.max(query.offset ?? 0, 0);
  let q = serviceSupabase()
    .from("codes")
    .select(COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (query.status && query.status !== "all") q = q.eq("status", query.status);
  else q = q.neq("status", "pending_payment");
  if (query.ownerId) q = q.eq("owner_id", query.ownerId);
  const search = query.search?.trim().replace(/[%,()*]/g, " ").trim();
  if (search) q = q.or(`slug.ilike.%${search.toLowerCase()}%,name.ilike.%${search}%,destination.ilike.%${search}%`);
  const { data, error, count } = await q.returns<Row[]>();
  if (error) throw new Error(`admin list codes failed: ${error.message}`);
  return { codes: (data ?? []).map(fromRow), total: count ?? 0 };
}

/** Working link codes for the daily safety recheck, oldest id first, in pages. */
export async function listWorkingLinkCodes(afterId: string | null, limit: number): Promise<Code[]> {
  let q = serviceSupabase()
    .from("codes")
    .select(COLUMNS)
    .in("status", ["active", "archived"])
    .eq("content_type", "url")
    .not("destination", "is", null)
    .order("id", { ascending: true })
    .limit(limit);
  if (afterId) q = q.gt("id", afterId);
  const { data, error } = await q.returns<Row[]>();
  if (error) throw new Error(`list link codes failed: ${error.message}`);
  return (data ?? []).map(fromRow);
}

/** Working page IDs for the pages module; the retained destination is deliberately not selected. */
export async function listWorkingPageIds(afterId: string | null, limit: number): Promise<string[]> {
  let q = serviceSupabase().from("codes").select("id")
    .in("status", ["active", "archived"]).eq("content_type", "page").order("id").limit(limit);
  if (afterId) q = q.gt("id", afterId);
  const { data, error } = await q.returns<{ id: string }[]>();
  if (error) throw new Error("Page codes unavailable");
  return (data ?? []).map(row => row.id);
}

/** Counts by status for the admin overview. */
export async function countCodesByStatus(): Promise<Record<Code["status"], number>> {
  const statuses: Code["status"][] = ["active", "archived", "blocked", "refunded", "disputed", "pending_payment"];
  const db = serviceSupabase();
  const counts = await Promise.all(
    statuses.map((s) => db.from("codes").select("id", { count: "exact", head: true }).eq("status", s)),
  );
  return Object.fromEntries(statuses.map((s, i) => [s, counts[i].count ?? 0])) as Record<Code["status"], number>;
}
