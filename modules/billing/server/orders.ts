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
