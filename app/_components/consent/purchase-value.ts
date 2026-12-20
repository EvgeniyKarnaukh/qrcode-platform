import "server-only";
import { listOrdersForUser } from "@/modules/billing/server";
import type { Sku } from "@/modules/billing";

/**
 * The public billing API does not expose a session-to-order lookup. Only
 * report a value when all paid orders for this SKU agree, including discounts.
 * An ambiguous value must never be reported as revenue.
 */
export async function purchaseValueFor(userId: string | null, sku: Sku): Promise<number | null> {
  if (!userId || !process.env.NEXT_PUBLIC_GOOGLE_ADS_ID) return null;
  try {
    const orders = (await listOrdersForUser(userId)).filter((order) => order.product === sku && order.status === "paid");
    const values = new Set(orders.map((order) => order.currency?.toLowerCase() === "eur" ? order.amountTotal : null));
    const [amount] = values;
    return values.size === 1 && typeof amount === "number" && amount >= 0 ? amount / 100 : null;
  } catch {
    // Measurement must never prevent access to a paid code.
    return null;
  }
}
