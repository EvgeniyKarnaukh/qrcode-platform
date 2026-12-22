import type { RedirectRecord } from "./record.ts";

/**
 * Rules for keeping the edge copy (Cloudflare KV) equal to Supabase.
 * Pure, so they are unit tested and shared by the app and the Worker.
 */

/** Stored as KV metadata next to each record, so reconciliation can compare without reading values. */
export interface EdgeMetadata {
  updatedAt: string;
  status: RedirectRecord["status"];
}

export const edgeMetadataFor = (record: RedirectRecord): EdgeMetadata => ({
  updatedAt: record.updatedAt,
  status: record.status,
});

/** Inline attempts for one KV write before it goes to the retry queue. */
export const KV_WRITE_ATTEMPTS = 3;

/** Worth trying again: network errors (status 0), rate limits and Cloudflare-side errors. */
export function isRetryableStatus(status: number): boolean {
  return status === 0 || status === 408 || status === 429 || status >= 500;
}

/** Keys a bulk write names as not stored (`result.unsuccessful_keys`); none when the answer has no list. */
export function unsuccessfulKeys(body: unknown): Set<string> {
  const keys = (body as { result?: { unsuccessful_keys?: unknown } } | null)?.result?.unsuccessful_keys;
  return new Set(Array.isArray(keys) ? keys.filter((k): k is string => typeof k === "string") : []);
}

/** Pause before inline attempt `attempt` (1-based; the first try has no pause). */
export function inlineBackoffMs(attempt: number): number {
  return attempt <= 1 ? 0 : 250 * 4 ** (attempt - 2); // 0, 250, 1000
}

/** When a queued write is tried again: 1, 2, 4 … minutes, capped at 6 hours. It is never dropped. */
export function queueBackoffMinutes(attempts: number): number {
  return Math.min(2 ** Math.max(0, attempts - 1), 360);
}

/** A queued write failing this many times pages a human. */
export const QUEUE_ALERT_ATTEMPTS = 5;

export interface ReconcilePlan {
  /** Slugs whose KV copy is missing or differs from Supabase: rewrite them. */
  write: string[];
  /** KV keys with no resolvable code in Supabase. Reported, never deleted automatically. */
  orphans: string[];
}

/**
 * Compares the source of truth with what KV holds.
 * `edge` maps slug → metadata, or null for an old record written without metadata.
 */
export function planReconcile(
  truth: ReadonlyMap<string, RedirectRecord>,
  edge: ReadonlyMap<string, EdgeMetadata | null>,
): ReconcilePlan {
  const write: string[] = [];
  for (const [slug, record] of truth) {
    const meta = edge.get(slug);
    if (!meta || meta.updatedAt !== record.updatedAt || meta.status !== record.status) write.push(slug);
  }
  const orphans = [...edge.keys()].filter((slug) => !truth.has(slug));
  return { write: write.sort(), orphans: orphans.sort() };
}

/** KV key that the reconciliation stamps; the Worker's /__health reads it. */
export const EDGE_HEALTH_KEY = "health:edge";
