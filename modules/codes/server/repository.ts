import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import type { CodeStatus, ContentType, RedirectRecord } from "@/modules/redirect";
import { publishRedirectRecord } from "@/modules/redirect/server";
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
  /** Owner's switch for scan counting (ADR 0006). The code works the same either way. */
  analyticsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CodeRow {
  id: string;
  slug: string;
  owner_id: string | null;
  name: string | null;
  content_type: ContentType;
  destination: string | null;
  status: Code["status"];
  paid_at: string | null;
  analytics_enabled: boolean;
  created_at: string;
  updated_at: string;
}

const COLUMNS = "id, slug, owner_id, name, content_type, destination, status, paid_at, analytics_enabled, created_at, updated_at";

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
    analyticsEnabled: row.analytics_enabled ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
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
export async function createPendingCode(input: { destination: string; name: string | null }): Promise<Code> {
  const db = serviceSupabase();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await db
      .from("codes")
      .insert({ slug: createRandomSlug(), destination: input.destination, name: input.name })
      .select(COLUMNS)
      .single<CodeRow>();
    if (data) return fromRow(data);
    if (error?.code !== "23505") throw new Error(`create code failed: ${error?.message}`);
  }
  throw new Error("create code failed: no free slug after 5 attempts");
}

export async function getCodeById(id: string): Promise<Code | null> {
  const { data } = await serviceSupabase().from("codes").select(COLUMNS).eq("id", id).maybeSingle<CodeRow>();
  return data ? fromRow(data) : null;
}

export async function getCodeBySlug(slug: string): Promise<Code | null> {
  const { data } = await serviceSupabase().from("codes").select(COLUMNS).eq("slug", slug).maybeSingle<CodeRow>();
  return data ? fromRow(data) : null;
}

/** Codes the owner sees in the dashboard, newest first. */
export async function listCodesForOwner(ownerId: string): Promise<Code[]> {
  const { data, error } = await serviceSupabase()
    .from("codes")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .neq("status", "pending_payment")
    .order("created_at", { ascending: false })
    .returns<CodeRow[]>();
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
  | { status: "active" | "archived" }
  | { analytics_enabled: boolean };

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

async function syncEdge(code: Code) {
  const record = toRedirectRecord(code);
  if (record) await publishRedirectRecord(code.slug, record);
}
