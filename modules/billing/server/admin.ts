import "server-only";
import { serviceSupabase } from "@/modules/core/server";

export interface AdminOrder {
  id: string;
  codeId: string | null;
  userId: string | null;
  sku: string;
  quantity: number;
  status: "open" | "paid" | "refunded" | "disputed" | "expired";
  email: string | null;
  amountTotal: number | null;
  currency: string | null;
  livemode: boolean;
  stripePaymentIntentId: string | null;
  paidAt: string | null;
  createdAt: string;
}

const COLUMNS =
  "id, code_id, user_id, sku, quantity, status, email, amount_total, currency, livemode, stripe_payment_intent_id, paid_at, created_at";

interface Row {
  id: string;
  code_id: string | null;
  user_id: string | null;
  sku: string;
  quantity: number;
  status: AdminOrder["status"];
  email: string | null;
  amount_total: number | null;
  currency: string | null;
  livemode: boolean;
  stripe_payment_intent_id: string | null;
  paid_at: string | null;
  created_at: string;
}

/** Orders for the admin panel, newest first. Search matches the buyer email. */
export async function listOrdersForAdmin(input: {
  status?: AdminOrder["status"] | "all";
  search?: string;
  userId?: string;
  limit?: number;
  offset?: number;
}): Promise<{ orders: AdminOrder[]; total: number }> {
  const limit = Math.min(Math.max(input.limit ?? 50, 1), 200);
  const offset = Math.max(input.offset ?? 0, 0);
  let q = serviceSupabase()
    .from("orders")
    .select(COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (input.status && input.status !== "all") q = q.eq("status", input.status);
  if (input.userId) q = q.eq("user_id", input.userId);
  const search = input.search?.trim().replace(/[%,()*]/g, " ").trim();
  if (search) q = q.ilike("email", `%${search}%`);
  const { data, error, count } = await q.returns<Row[]>();
  if (error) throw new Error(`admin list orders failed: ${error.message}`);
  return {
    total: count ?? 0,
    orders: (data ?? []).map((r) => ({
      id: r.id,
      codeId: r.code_id,
      userId: r.user_id,
      sku: r.sku,
      quantity: r.quantity,
      status: r.status,
      email: r.email,
      amountTotal: r.amount_total,
      currency: r.currency,
      livemode: r.livemode,
      stripePaymentIntentId: r.stripe_payment_intent_id,
      paidAt: r.paid_at,
      createdAt: r.created_at,
    })),
  };
}

/** Paid orders and revenue (minor units, per currency) since a moment, for the overview. */
export async function paidOrderTotals(since: Date): Promise<{ count: number; revenue: Record<string, number> }> {
  const { data, error } = await serviceSupabase()
    .from("orders")
    .select("amount_total, currency")
    .eq("status", "paid")
    .gte("paid_at", since.toISOString())
    .returns<{ amount_total: number | null; currency: string | null }[]>();
  if (error) throw new Error(`order totals failed: ${error.message}`);
  const revenue: Record<string, number> = {};
  for (const r of data ?? []) {
    const cur = (r.currency ?? "eur").toLowerCase();
    revenue[cur] = (revenue[cur] ?? 0) + (r.amount_total ?? 0);
  }
  return { count: data?.length ?? 0, revenue };
}
