import { parseScanEvent, type ScanReceipt } from "../../../modules/analytics/index.ts";

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SECRET_KEY: string;
}

/**
 * Turns a queue batch into rows for `analytics_record_scans`. Each scan keeps
 * its queue message id, so a batch delivered twice is counted once.
 * Malformed messages are dropped (acked) instead of retried forever.
 */
export function toReceipts(messages: readonly { id: string; body: unknown }[]): ScanReceipt[] {
  const receipts: ScanReceipt[] = [];
  for (const m of messages) {
    const event = parseScanEvent(m.body);
    if (event) receipts.push({ id: m.id.slice(0, 64), ...event });
  }
  return receipts;
}

export async function handleBatch(batch: MessageBatch<unknown>, env: Env): Promise<void> {
  const receipts = toReceipts(batch.messages);
  if (receipts.length === 0) {
    batch.ackAll();
    return;
  }
  try {
    const res = await fetch(`${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/analytics_record_scans`, {
      method: "POST",
      headers: { apikey: env.SUPABASE_SECRET_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_scans: receipts }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`supabase ${res.status}: ${(await res.text()).slice(0, 200)}`);
    batch.ackAll();
  } catch (error) {
    console.error(`[scans] batch of ${receipts.length} failed, will retry`, error);
    // Exponential-ish backoff; the queue keeps messages for 24 h on the free plan.
    batch.retryAll({ delaySeconds: Math.min(3600, 30 * 2 ** Math.min(batch.messages[0]?.attempts ?? 1, 7)) });
  }
}

export default {
  queue: handleBatch,
} satisfies ExportedHandler<Env>;
