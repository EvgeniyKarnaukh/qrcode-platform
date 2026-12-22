import "server-only";
import { optionalEnv } from "@/modules/core/server";
import { kvKeyForSlug, type RedirectRecord } from "../domain/record.ts";
import { kvKeyForHost, type LinkHostRecord } from "../domain/link-host.ts";
import {
  EDGE_HEALTH_KEY,
  KV_WRITE_ATTEMPTS,
  edgeMetadataFor,
  inlineBackoffMs,
  isRetryableStatus,
  unsuccessfulKeys,
  type EdgeMetadata,
} from "../domain/edge-sync.ts";

/**
 * The edge copy of each code in Cloudflare KV, written through the Cloudflare API.
 * Supabase stays the source of truth. A failed write is retried inline; the caller
 * queues what still fails, and the daily reconciliation repairs anything left.
 */

export type EdgeWriteResult =
  | { ok: true }
  /** `failedSlugs`: the records that were not written. The others are in KV. */
  | { ok: false; error: string; retryable: boolean; failedSlugs: string[] };

interface KvConfig {
  base: string;
  token: string;
}

function kvConfig(): KvConfig | null {
  const accountId = optionalEnv("CLOUDFLARE_ACCOUNT_ID");
  const token = optionalEnv("CLOUDFLARE_API_TOKEN");
  const namespace = optionalEnv("CLOUDFLARE_KV_NAMESPACE_ID");
  if (!accountId || !token || !namespace) return null;
  const api = optionalEnv("CLOUDFLARE_API_BASE") ?? "https://api.cloudflare.com/client/v4";
  return { base: `${api}/accounts/${accountId}/storage/kv/namespaces/${namespace}`, token };
}

/** False on previews without Cloudflare settings: scans then use the app fallback only. */
export const isEdgeConfigured = () => kvConfig() !== null;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function kvFetch(cfg: KvConfig, path: string, init: RequestInit = {}): Promise<Response | { status: 0; error: string }> {
  try {
    return await fetch(`${cfg.base}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json", ...init.headers },
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    return { status: 0, error: error instanceof Error ? error.message : String(error) };
  }
}

/** Writes up to 10 000 records in one call, with inline retries on network and Cloudflare errors. */
export async function writeRedirectRecords(
  entries: ReadonlyArray<{ slug: string; record: RedirectRecord }>,
): Promise<EdgeWriteResult> {
  const cfg = kvConfig();
  if (!cfg) return { ok: false, error: "edge not configured", retryable: false, failedSlugs: entries.map((e) => e.slug) };

  let left = entries;
  let error = "not tried";
  let retryable = true;
  for (let attempt = 1; attempt <= KV_WRITE_ATTEMPTS && left.length > 0 && retryable; attempt++) {
    await sleep(inlineBackoffMs(attempt));
    const body = JSON.stringify(
      left.map(({ slug, record }) => ({
        key: kvKeyForSlug(slug),
        value: JSON.stringify(record),
        metadata: edgeMetadataFor(record),
      })),
    );
    const res = await kvFetch(cfg, "/bulk", { method: "PUT", body });
    if (res instanceof Response && res.ok) {
      // A bulk write can succeed for most keys and name the ones it could not store.
      const failed = unsuccessfulKeys(await res.json().catch(() => null));
      left = left.filter(({ slug }) => failed.has(kvKeyForSlug(slug)));
      error = `${left.length} key(s) not stored`;
    } else {
      error = res instanceof Response ? `HTTP ${res.status}` : res.error;
      retryable = isRetryableStatus(res.status);
    }
  }
  if (left.length === 0) return { ok: true };
  console.error(`[redirect] KV write of ${left.length} record(s) failed: ${error}`);
  return { ok: false, error, retryable, failedSlugs: left.map((e) => e.slug) };
}

export const publishRedirectRecord = (slug: string, record: RedirectRecord) =>
  writeRedirectRecords([{ slug, record }]);

/** Every `code:` key in KV with its metadata (null for records written before metadata existed). */
export async function listEdgeRecords(): Promise<Map<string, EdgeMetadata | null>> {
  const cfg = kvConfig();
  if (!cfg) throw new Error("edge not configured");
  const out = new Map<string, EdgeMetadata | null>();
  let cursor = "";
  do {
    const query = new URLSearchParams({ prefix: "code:", limit: "1000" });
    if (cursor) query.set("cursor", cursor);
    const res = await kvFetch(cfg, `/keys?${query}`);
    if (!(res instanceof Response) || !res.ok) {
      throw new Error(`KV list failed: ${res instanceof Response ? `HTTP ${res.status}` : res.error}`);
    }
    const json = (await res.json()) as {
      result: { name: string; metadata?: Partial<EdgeMetadata> }[];
      result_info?: { cursor?: string };
    };
    for (const key of json.result) {
      const meta = key.metadata;
      out.set(
        key.name.slice("code:".length),
        meta?.updatedAt && meta.status ? { updatedAt: meta.updatedAt, status: meta.status } : null,
      );
    }
    cursor = json.result_info?.cursor ?? "";
  } while (cursor);
  return out;
}

/** Stamps the time of the last successful reconciliation; the Worker's /__health reads it. */
export async function stampEdgeHealth(at: string): Promise<boolean> {
  const cfg = kvConfig();
  if (!cfg) return false;
  const res = await kvFetch(cfg, `/values/${encodeURIComponent(EDGE_HEALTH_KEY)}`, {
    method: "PUT",
    body: JSON.stringify({ reconciledAt: at }),
  });
  return res instanceof Response && res.ok;
}

/**
 * Lets the Worker answer for a customer's domain without the app (ADR 0015). A failed write is
 * safe: the Worker asks the app instead, and the app publishes again.
 */
export async function publishLinkHost(host: string, accountId: string): Promise<boolean> {
  const cfg = kvConfig();
  if (!cfg) return false;
  const record: LinkHostRecord = { v: 1, accountId };
  const res = await kvFetch(cfg, `/values/${encodeURIComponent(kvKeyForHost(host))}`, {
    method: "PUT",
    body: JSON.stringify(record),
  });
  return res instanceof Response && res.ok;
}

export async function removeLinkHost(host: string): Promise<boolean> {
  const cfg = kvConfig();
  if (!cfg) return true;
  const res = await kvFetch(cfg, `/values/${encodeURIComponent(kvKeyForHost(host))}`, { method: "DELETE" });
  return res instanceof Response && (res.ok || res.status === 404);
}
