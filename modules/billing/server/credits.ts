import "server-only";
import { createHash } from "node:crypto";
import { serviceSupabase } from "@/modules/core/server";
import { creditsToRestore, type DisputeEntry } from "../domain/restoration.ts";

/**
 * Code credits from packs. The ledger (table credit_ledger) is append-only and every
 * row belongs to the pack order it came from, so a refund knows which codes it paid for.
 */

/** Credits left on an account. */
export async function creditBalance(userId: string): Promise<number> {
  const { data, error } = await serviceSupabase().rpc("billing_credit_balance", { p_user: userId });
  if (error) throw new Error(`credit balance failed: ${error.message}`);
  return Number(data ?? 0);
}

/** Adds a paid pack to the account. Safe to call any number of times. */
export async function grantPackCredits(orderId: string, userId: string, credits: number): Promise<void> {
  const { error } = await serviceSupabase()
    .from("credit_ledger")
    .insert({ user_id: userId, order_id: orderId, delta: credits, reason: "pack_purchase" });
  if (error && error.code !== "23505") throw new Error(`grant credits failed: ${error.message}`);
}

/**
 * Takes one credit for each code, all or nothing. False means the account has too few
 * credits and nothing was taken. The codes must exist (pending payment) before this call.
 */
export async function spendCreditsForCodes(userId: string, codeIds: string[]): Promise<boolean> {
  if (codeIds.length === 0) return true;
  const { data, error } = await serviceSupabase().rpc("billing_spend_credits", {
    p_user: userId,
    p_code_ids: codeIds,
  });
  if (error) throw new Error(`spend credits failed: ${error.message}`);
  return data === true;
}

/** Which of these codes this account paid for with a credit. Used to finish a half-done bulk create. */
export async function codeIdsPaidWithCredits(userId: string, among: string[]): Promise<string[]> {
  const paid: string[] = [];
  // 100 ids at a time: they travel in the request address, which has a size limit.
  for (let i = 0; i < among.length; i += 100) {
    const { data, error } = await serviceSupabase()
      .from("credit_ledger")
      .select("code_id")
      .eq("user_id", userId)
      .eq("reason", "code_created")
      .in("code_id", among.slice(i, i + 100))
      .returns<{ code_id: string | null }[]>();
    if (error) throw new Error(`list credit codes failed: ${error.message}`);
    paid.push(...(data ?? []).flatMap((r) => (r.code_id ? [r.code_id] : [])));
  }
  return paid;
}

const PAGE = 1000;

/** What paid for credits: a pack order (or a bank invoice, which is an order too) or a subscription invoice. */
export type CreditSource = { order_id: string } | { subscription_invoice_id: string };

const sourceColumn = (source: CreditSource): [string, string] =>
  "order_id" in source ? ["order_id", source.order_id] : ["subscription_invoice_id", source.subscription_invoice_id];

/** Codes made from the credits of one purchase. */
export async function codeIdsPaidFrom(source: CreditSource): Promise<string[]> {
  const ids: string[] = [];
  // The API returns at most 1,000 rows at a time, and an invoice can cover more codes than that.
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await serviceSupabase()
      .from("credit_ledger")
      .select("code_id")
      .eq(...sourceColumn(source))
      .eq("reason", "code_created")
      .order("id")
      .range(from, from + PAGE - 1)
      // While a page renders, React answers a repeated GET with the first response. A signal opts out.
      .abortSignal(new AbortController().signal)
      .returns<{ code_id: string | null }[]>();
    if (error) throw new Error(`list codes of a purchase failed: ${error.message}`);
    ids.push(...(data ?? []).flatMap((r) => (r.code_id ? [r.code_id] : [])));
    if ((data ?? []).length < PAGE) return ids;
  }
}

/** Full refund or chargeback of a pack: the unused credits go away. */
export async function revokePackCredits(orderId: string, reason: "pack_refunded" | "pack_disputed"): Promise<void> {
  const { error } = await serviceSupabase().rpc("billing_revoke_pack_credits", { p_order: orderId, p_reason: reason });
  if (error) throw new Error(`revoke credits failed: ${error.message}`);
}

/** Full refund or chargeback of a subscription invoice: its unused included codes go away. */
export async function revokeInvoiceCredits(
  invoiceId: string,
  reason: "subscription_refunded" | "subscription_disputed",
): Promise<void> {
  const { error } = await serviceSupabase().rpc("billing_revoke_invoice_credits", { p_invoice: invoiceId, p_reason: reason });
  if (error) throw new Error(`revoke included codes failed: ${error.message}`);
}

/**
 * A chargeback we won: give back exactly the credits the dispute took. Safe to call any number of
 * times, also at the same moment: the id of the new entry follows from the entry that took the
 * credits, so the database accepts it once.
 */
export async function restoreDisputedCredits(source: CreditSource): Promise<void> {
  const db = serviceSupabase();
  const { data, error } = await db
    .from("credit_ledger")
    .select("id, user_id, delta, reason")
    .eq(...sourceColumn(source))
    .in("reason", ["pack_disputed", "subscription_disputed", "dispute_won"])
    .order("created_at")
    .order("id")
    .abortSignal(new AbortController().signal)
    .returns<(DisputeEntry & { user_id: string | null })[]>();
  if (error) throw new Error(`read dispute credits failed: ${error.message}`);
  const entries = data ?? [];
  for (const { takenBy, delta } of creditsToRestore(entries)) {
    const insert = await db.from("credit_ledger").insert({
      id: restorationId(takenBy),
      user_id: entries.find((entry) => entry.id === takenBy)?.user_id ?? null,
      ...source,
      delta,
      reason: "dispute_won",
    });
    if (insert.error && insert.error.code !== "23505") throw new Error(`restore credits failed: ${insert.error.message}`);
  }
}

/** A UUID that is always the same for one ledger entry. */
function restorationId(entryId: string): string {
  const hex = createHash("sha256").update(`dispute_won:${entryId}`).digest("hex");
  // Version 8: a UUID with our own content.
  return [hex.slice(0, 8), hex.slice(8, 12), `8${hex.slice(13, 16)}`, `8${hex.slice(17, 20)}`, hex.slice(20, 32)].join("-");
}
