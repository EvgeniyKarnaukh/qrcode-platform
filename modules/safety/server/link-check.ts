import "server-only";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import {
  lookupEach,
  parseSafeBrowsingResponse,
  parseWebRiskResponse,
  safeBrowsingRequestBody,
  webRiskSearchUrl,
  type LinkProvider,
  type LinkVerdict,
} from "../domain/link-check.ts";

export type CheckContext = "create" | "edit" | "bulk" | "recheck" | "report";

function provider(): { name: LinkProvider; key: string } | null {
  const webRisk = optionalEnv("WEB_RISK_API_KEY");
  if (webRisk) return { name: "web-risk", key: webRisk };
  const safeBrowsing = optionalEnv("SAFE_BROWSING_API_KEY");
  if (safeBrowsing) return { name: "safe-browsing", key: safeBrowsing };
  return null;
}

export const isLinkCheckConfigured = () => provider() !== null;

/**
 * Asks Google about each url. Never throws: a Google outage must not stop a
 * customer from saving a code, so failures come back as `error` and the daily
 * recheck tries again.
 */
export async function lookupLinks(
  urls: string[],
  { concurrency = 10, budgetMs }: { concurrency?: number; budgetMs?: number } = {},
): Promise<Map<string, LinkVerdict>> {
  const p = provider();
  const result = new Map<string, LinkVerdict>();
  if (!p) {
    for (const u of urls) result.set(u, { verdict: "skipped" });
    return result;
  }
  if (p.name === "web-risk") {
    // uris:search takes one url per call; run a few at a time.
    return lookupEach(urls, (u) => webRiskLookup(u, p.key), { concurrency, budgetMs });
  }
  for (let i = 0; i < urls.length; i += 500) {
    const chunk = urls.slice(i, i + 500);
    for (const [u, v] of await safeBrowsingLookup(chunk, p.key)) result.set(u, v);
  }
  return result;
}

async function webRiskLookup(url: string, key: string): Promise<LinkVerdict> {
  try {
    const res = await fetch(webRiskSearchUrl(url, key), { signal: AbortSignal.timeout(4000), cache: "no-store" });
    if (!res.ok) return { verdict: "error", detail: `web-risk ${res.status}` };
    return parseWebRiskResponse(await res.json());
  } catch (error) {
    return { verdict: "error", detail: error instanceof Error ? error.message : "web-risk failed" };
  }
}

async function safeBrowsingLookup(urls: string[], key: string): Promise<Map<string, LinkVerdict>> {
  try {
    const res = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(safeBrowsingRequestBody(urls)),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`safe-browsing ${res.status}`);
    return parseSafeBrowsingResponse(await res.json(), urls);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "safe-browsing failed";
    return new Map(urls.map((u) => [u, { verdict: "error", detail } as LinkVerdict]));
  }
}

/** Checks one destination and keeps the result for the admin panel. */
export async function checkDestination(
  url: string,
  context: CheckContext,
  codeId: string | null = null,
  privateLink = false,
): Promise<LinkVerdict> {
  const verdict = (await lookupLinks([url])).get(url) ?? { verdict: "skipped" };
  await recordChecks([{ url, codeId, verdict, privateLink }], context);
  return verdict;
}

/** checkDestination for a whole list: the same question per link, and one database write for all answers. */
export async function checkDestinations(urls: string[], context: CheckContext): Promise<Map<string, LinkVerdict>> {
  const verdicts = await lookupLinks([...new Set(urls)], { concurrency: 25, budgetMs: 20_000 });
  await recordChecks([...verdicts].map(([url, verdict]) => ({ url, codeId: null, verdict })), context);
  return verdicts;
}

export async function recordChecks(
  rows: { url: string; codeId: string | null; verdict: LinkVerdict; privateLink?:boolean }[],
  context: CheckContext,
): Promise<void> {
  if (rows.length === 0) return;
  const name = provider()?.name ?? "none";
  const { error } = await serviceSupabase()
    .from("link_checks")
    .insert(
      rows.map((r) => ({
        url: r.privateLink ? "[private payment link]" : r.url.slice(0, 2048),
        code_id: r.codeId,
        verdict: r.verdict.verdict,
        threats: r.verdict.verdict === "unsafe" ? r.verdict.threats : [],
        provider: name,
        context,
      })),
    );
  // Logging a check must never block the customer; the verdict itself was already used.
  if (error) console.error("[safety] could not record link check", error.message);
}

export interface LinkCheckRow {
  url: string;
  verdict: LinkVerdict["verdict"];
  threats: string[];
  provider: string;
  context: CheckContext;
  checkedAt: string;
}

export async function listChecksForCode(codeId: string, limit = 10): Promise<LinkCheckRow[]> {
  const { data } = await serviceSupabase()
    .from("link_checks")
    .select("url, verdict, threats, provider, context, checked_at")
    .eq("code_id", codeId)
    .order("checked_at", { ascending: false })
    .limit(limit)
    .returns<{ url: string; verdict: LinkVerdict["verdict"]; threats: string[]; provider: string; context: CheckContext; checked_at: string }[]>();
  return (data ?? []).map((r) => ({ ...r, checkedAt: r.checked_at }));
}
