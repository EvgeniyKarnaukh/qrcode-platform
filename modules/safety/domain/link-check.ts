/**
 * Unsafe-link verdicts from Google. Pure parsing and request building, so the
 * rules are tested without network.
 *
 * Providers:
 * - `web-risk`: Google Cloud Web Risk `uris:search`, licensed for commercial use
 *   (first 100,000 lookups a month free). Used when WEB_RISK_API_KEY is set.
 * - `safe-browsing`: Google Safe Browsing v4 `threatMatches:find`. Google limits it
 *   to non-commercial use, so it is only a fallback for previews and tests.
 */
export type LinkProvider = "web-risk" | "safe-browsing";

export type LinkVerdict =
  | { verdict: "safe" }
  | { verdict: "unsafe"; threats: string[] }
  | { verdict: "error"; detail: string }
  | { verdict: "skipped" };

export const WEB_RISK_THREAT_TYPES = ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"] as const;
export const SAFE_BROWSING_THREAT_TYPES = [
  "MALWARE",
  "SOCIAL_ENGINEERING",
  "UNWANTED_SOFTWARE",
  "POTENTIALLY_HARMFUL_APPLICATION",
] as const;

/**
 * Asks about each distinct url once, `concurrency` at a time, with the same `lookup` a single link
 * gets, so a list and a single link always get the same verdict. Once `budgetMs` has passed, no new
 * question is asked: the rest come back as `error`, like any Google outage (ADR 0007), and the daily
 * recheck covers them. A slow Google can then never hang a customer's list for minutes.
 */
export async function lookupEach(
  urls: string[],
  lookup: (url: string) => Promise<LinkVerdict>,
  { concurrency, budgetMs = Infinity }: { concurrency: number; budgetMs?: number },
): Promise<Map<string, LinkVerdict>> {
  const unique = [...new Set(urls)];
  const result = new Map<string, LinkVerdict>();
  const started = Date.now();
  let next = 0;
  async function worker() {
    while (next < unique.length) {
      const url = unique[next++];
      result.set(url, Date.now() - started > budgetMs ? { verdict: "error", detail: "out of time" } : await lookup(url));
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, unique.length) }, worker));
  return result;
}

export function webRiskSearchUrl(uri: string, key: string): string {
  const params = new URLSearchParams();
  for (const t of WEB_RISK_THREAT_TYPES) params.append("threatTypes", t);
  params.set("uri", uri);
  params.set("key", key);
  return `https://webrisk.googleapis.com/v1/uris:search?${params.toString()}`;
}

/** `{}` means no match; `{ threat: { threatTypes: [...] } }` means unsafe. */
export function parseWebRiskResponse(body: unknown): LinkVerdict {
  if (typeof body !== "object" || body === null) return { verdict: "error", detail: "bad response" };
  const threat = (body as { threat?: { threatTypes?: unknown } }).threat;
  if (!threat) return { verdict: "safe" };
  const types = Array.isArray(threat.threatTypes) ? threat.threatTypes.filter((t) => typeof t === "string") : [];
  return { verdict: "unsafe", threats: types.length ? types : ["UNKNOWN"] };
}

export function safeBrowsingRequestBody(urls: string[]) {
  return {
    client: { clientId: "lifetimeqrcode", clientVersion: "1.0" },
    threatInfo: {
      threatTypes: [...SAFE_BROWSING_THREAT_TYPES],
      platformTypes: ["ANY_PLATFORM"],
      threatEntryTypes: ["URL"],
      threatEntries: urls.map((url) => ({ url })),
    },
  };
}

/** Verdict per requested url. `{}` means none matched. */
export function parseSafeBrowsingResponse(body: unknown, urls: string[]): Map<string, LinkVerdict> {
  const result = new Map<string, LinkVerdict>();
  if (typeof body !== "object" || body === null) {
    for (const u of urls) result.set(u, { verdict: "error", detail: "bad response" });
    return result;
  }
  const matches = (body as { matches?: unknown }).matches;
  const threats = new Map<string, string[]>();
  if (Array.isArray(matches)) {
    for (const m of matches) {
      const url = (m as { threat?: { url?: unknown } })?.threat?.url;
      const type = (m as { threatType?: unknown })?.threatType;
      if (typeof url !== "string") continue;
      threats.set(url, [...(threats.get(url) ?? []), typeof type === "string" ? type : "UNKNOWN"]);
    }
  }
  for (const u of urls) {
    const t = threats.get(u);
    result.set(u, t ? { verdict: "unsafe", threats: [...new Set(t)] } : { verdict: "safe" });
  }
  return result;
}

/** Human labels for the admin panel. */
export function threatLabel(type: string): string {
  switch (type) {
    case "SOCIAL_ENGINEERING":
      return "Phishing or deceptive site";
    case "MALWARE":
      return "Malware";
    case "UNWANTED_SOFTWARE":
      return "Unwanted software";
    case "POTENTIALLY_HARMFUL_APPLICATION":
      return "Harmful app";
    default:
      return type;
  }
}
