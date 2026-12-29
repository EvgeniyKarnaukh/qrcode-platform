import "server-only";
import { serviceSupabase } from "@/modules/core/server";

/** An order as the customer may see it (data export). No Stripe ids: they mean nothing outside Stripe. */
export interface CustomerOrder {
  id: string;
  product: string;
  quantity: number;
  status: string;
  amountTotal: number | null;
  currency: string | null;
  createdAt: string;
  paidAt: string | null;
}

interface OrderRow {
  id: string;
  sku: string;
  quantity: number;
  status: string;
  amount_total: number | null;
  currency: string | null;
  created_at: string;
  paid_at: string | null;
}

/** Orders of one account, oldest first. Unfinished checkouts (open, expired) are left out. */
export async function listOrdersForUser(userId: string): Promise<CustomerOrder[]> {
  const { data, error } = await serviceSupabase()
    .from("orders")
    .select("id, sku, quantity, status, amount_total, currency, created_at, paid_at")
    .eq("user_id", userId)
    .in("status", ["paid", "refunded", "disputed"])
    .order("created_at", { ascending: true })
    .returns<OrderRow[]>();
  if (error) throw new Error(`list orders failed: ${error.message}`);
  return (data ?? []).map((r) => ({
    id: r.id,
    product: r.sku,
    quantity: r.quantity,
    status: r.status,
    amountTotal: r.amount_total,
    currency: r.currency,
    createdAt: r.created_at,
    paidAt: r.paid_at,
  }));
}

import { FOUND_OPTIONS, type FoundOption } from "@/modules/marketing";
import { stripe } from "./stripe.ts";
import { APP_TAG } from "./app-tag.ts";

const validSession = (id: string) => /^cs_[a-zA-Z0-9_]{1,250}$/.test(id);

/** A checkout session is the same proof of purchase used by the done page.
 * Match only a paid session of our app; answers are immutable and never sent to Stripe. */
async function foundTarget(sessionId: string) {
  if (!validSession(sessionId)) return null;
  const db = serviceSupabase();
  const order = await db.from("orders").select("id, found_by").eq("stripe_checkout_session_id", sessionId).eq("status", "paid").maybeSingle<{id: string; found_by: FoundOption | null}>();
  if (order.error) return null;
  if (order.data) return { table: "orders" as const, ...order.data };
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    if (session.mode !== "subscription" || session.metadata?.app !== APP_TAG || session.payment_status === "unpaid" || session.status !== "complete") return null;
    const id = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
    if (!id) return null;
    const sub = await db.from("subscriptions").select("id, found_by").eq("stripe_subscription_id", id).maybeSingle<{id: string; found_by: FoundOption | null}>();
    return sub.data && !sub.error ? { table: "subscriptions" as const, ...sub.data } : null;
  } catch { return null; }
}
export async function foundAnswer(sessionId: string): Promise<FoundOption | null | undefined> {
  try { return (await foundTarget(sessionId))?.found_by; } catch { return undefined; }
}
export async function saveFoundAnswer(sessionId: string, answer: unknown): Promise<boolean> {
  if (!FOUND_OPTIONS.includes(answer as FoundOption)) return false;
  try {
    const target = await foundTarget(sessionId);
    if (!target) return false;
    if (target.found_by) return true;
    const { error } = await serviceSupabase().from(target.table).update({ found_by: answer }).eq("id", target.id).is("found_by", null);
    return !error;
  } catch { return false; }
}
