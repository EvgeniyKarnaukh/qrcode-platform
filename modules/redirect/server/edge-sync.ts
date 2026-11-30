import "server-only";
import { optionalEnv } from "@/modules/core/server";
import { kvKeyForSlug, type RedirectRecord } from "../domain/record.ts";

/**
 * Writes a code's record to Cloudflare KV so the Worker answers at the edge.
 * Supabase stays the source of truth: if Cloudflare is not configured or the
 * write fails, scans still work through the app fallback (/qr/<slug>), which
 * refills KV. A retry queue and the daily reconciliation come with the Worker deploy.
 */
export async function publishRedirectRecord(
  slug: string,
  record: RedirectRecord,
): Promise<"written" | "not-configured" | "failed"> {
  const accountId = optionalEnv("CLOUDFLARE_ACCOUNT_ID");
  const token = optionalEnv("CLOUDFLARE_API_TOKEN");
  const namespace = optionalEnv("CLOUDFLARE_KV_NAMESPACE_ID");
  if (!accountId || !token || !namespace) return "not-configured";

  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/storage/kv/namespaces/${namespace}/values/${encodeURIComponent(kvKeyForSlug(slug))}`;
  try {
    const res = await fetch(url, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error(`[redirect] KV write ${slug} failed: ${res.status}`);
    return res.ok ? "written" : "failed";
  } catch (error) {
    console.error(`[redirect] KV write ${slug} failed`, error);
    return "failed";
  }
}
