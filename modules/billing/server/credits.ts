import "server-only";
import { serviceSupabase } from "@/modules/core/server";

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

/** Codes made from the credits of one pack order or invoice. */
export async function codeIdsFromPack(orderId: string): Promise<string[]> {
  const ids: string[] = [];
  // The API returns at most 1,000 rows at a time, and an invoice can cover more codes than that.
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await serviceSupabase()
      .from("credit_ledger")
      .select("code_id")
      .eq("order_id", orderId)
      .eq("reason", "code_created")
      .order("id")
      .range(from, from + PAGE - 1)
      .returns<{ code_id: string | null }[]>();
    if (error) throw new Error(`list pack codes failed: ${error.message}`);
    ids.push(...(data ?? []).flatMap((r) => (r.code_id ? [r.code_id] : [])));
    if ((data ?? []).length < PAGE) return ids;
  }
}

/** Full refund or chargeback of a pack: the unused credits go away. */
export async function revokePackCredits(orderId: string, reason: "pack_refunded" | "pack_disputed"): Promise<void> {
  const { error } = await serviceSupabase().rpc("billing_revoke_pack_credits", { p_order: orderId, p_reason: reason });
  if (error) throw new Error(`revoke credits failed: ${error.message}`);
}

/** A chargeback we won: give back exactly the credits the dispute took. */
export async function restoreDisputedPackCredits(orderId: string): Promise<void> {
  const db = serviceSupabase();
  const { data, error } = await db
    .from("credit_ledger")
    .select("user_id, delta, reason")
    .eq("order_id", orderId)
    .in("reason", ["pack_disputed", "dispute_won"])
    .returns<{ user_id: string | null; delta: number; reason: string }[]>();
  if (error) throw new Error(`read dispute credits failed: ${error.message}`);
  const owed = -(data ?? []).reduce((sum, r) => sum + r.delta, 0);
  if (owed <= 0) return;
  const insert = await db
    .from("credit_ledger")
    .insert({ user_id: data?.[0]?.user_id ?? null, order_id: orderId, delta: owed, reason: "dispute_won" });
  if (insert.error) throw new Error(`restore credits failed: ${insert.error.message}`);
}
