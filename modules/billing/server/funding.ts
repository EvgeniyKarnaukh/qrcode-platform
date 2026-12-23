import "server-only";
import { restoreDisputedCode, stopCodeForPayment } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";

/** Why a purchase no longer pays for its codes. */
export type StoppedFunding = "refunded" | "disputed";

type Purchase = { id: string; status: string };

/** Ids travel in the request address, which has a size limit. */
const IDS = 100;

/**
 * Which of these codes were paid with money that went back: by the order that bought the code, or by
 * the pack, bank invoice or subscription invoice its credit came from. A code that is not in the
 * answer is paid as far as we know: without a refund or dispute on record, no code stops (ADR 0003).
 */
export async function stoppedFunding(codeIds: string[]): Promise<Map<string, StoppedFunding>> {
  const stopped = new Map<string, StoppedFunding>();
  for (let i = 0; i < codeIds.length; i += IDS) {
    const ids = codeIds.slice(i, i + IDS);
    const [orders, credits] = await Promise.all([
      rows<{ code_id: string; status: string }>("orders", "code_id, status", "code_id", ids),
      rows<{ code_id: string; reason: string; order_id: string | null; subscription_invoice_id: string | null }>(
        "credit_ledger",
        "code_id, reason, order_id, subscription_invoice_id",
        "code_id",
        ids,
      ),
    ]);
    const spent = credits.filter((c) => c.reason === "code_created");
    const [packs, invoices] = await Promise.all([
      rows<Purchase>("orders", "id, status", "id", unique(spent.map((c) => c.order_id))),
      rows<Purchase>("subscription_invoices", "id, status", "id", unique(spent.map((c) => c.subscription_invoice_id))),
    ]);
    const statusOf = new Map([...packs, ...invoices].map((p) => [p.id, p.status]));
    for (const id of ids) {
      const statuses = [
        ...orders.filter((o) => o.code_id === id).map((o) => o.status),
        ...spent.filter((c) => c.code_id === id).map((c) => statusOf.get(c.order_id ?? c.subscription_invoice_id ?? "")),
      ];
      if (statuses.includes("paid")) continue;
      if (statuses.includes("refunded")) stopped.set(id, "refunded");
      else if (statuses.includes("disputed")) stopped.set(id, "disputed");
    }
  }
  return stopped;
}

/** Times a payment may change while its codes are being switched. */
const ROUNDS = 4;

/**
 * For the moment codes were just switched on: stops those whose money went back meanwhile. A refund
 * handled earlier could not stop them, because they were not working yet. `applied` is what the caller
 * already took into account. Looks again after every change, so a dispute won meanwhile counts too.
 * Returns the codes that ended up stopped.
 */
export async function applyFunding(
  codeIds: string[],
  applied: Map<string, StoppedFunding> = new Map(),
): Promise<Map<string, StoppedFunding>> {
  for (let round = 0; round < ROUNDS; round++) {
    const now = await stoppedFunding(codeIds);
    const changed = codeIds.filter((id) => now.get(id) !== applied.get(id));
    if (changed.length === 0) return now;
    for (const id of changed) {
      const status = now.get(id);
      if (status) await stopCodeForPayment(id, status);
      else await restoreDisputedCode(id);
    }
    applied = now;
  }
  throw new Error("payments kept changing while their codes were switched");
}

const unique = (ids: (string | null)[]) => [...new Set(ids.filter((id): id is string => id !== null))];

async function rows<T>(table: string, columns: string, key: string, ids: string[]): Promise<T[]> {
  if (ids.length === 0) return [];
  const { data, error } = await serviceSupabase()
    .from(table)
    .select(columns)
    .in(key, ids)
    // While a page renders, React answers a repeated GET with the first response. A signal opts out.
    .abortSignal(new AbortController().signal)
    .returns<T[]>();
  if (error) throw new Error(`read payments of codes failed: ${error.message}`);
  return (data ?? []) as T[];
}
