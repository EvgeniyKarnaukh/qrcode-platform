export const SOURCE_COOKIE = "ltqr_source";
export const SOURCE_MAX_AGE = 90 * 86400;
export const FOUND_OPTIONS = ["search", "ad", "ai", "social", "friend", "print", "other"] as const;
export type FoundOption = (typeof FOUND_OPTIONS)[number];
export type Source = { source: string; medium: string; campaign: string };
export type SourceVisit = Source & { at: string };
export type Attribution = { v: 1; first: SourceVisit; last: SourceVisit };

function urlOf(value: string) {
  try {
    const url = new URL(value);
    return /^(https?):$/.test(url.protocol) && !url.username && !url.password ? url : null;
  } catch { return null; }
}

function label(value: unknown): string {
  if (typeof value !== "string") return "";
  const clean = value.trim().toLowerCase();
  return /^[a-z0-9._-]{1,60}$/.test(clean) ? clean : "";
}
const direct: Source = { source: "direct", medium: "none", campaign: "" };
const known = (host: string, domain: string) => host === domain || host.endsWith("." + domain);
function excluded(host: string, own: string) {
  return [own, "lifetimeqrcode.com", "ltqr.net", "stripe.com", "link.com", "supabase.co", "supabase.com", "accounts.google.com", "login.microsoftonline.com", "appleid.apple.com", "paypal.com"].some(domain => domain && known(host, domain));
}
const referrers = {
  ai: "chatgpt.com chat.openai.com claude.ai perplexity.ai gemini.google.com copilot.microsoft.com",
  organic: "bing.com duckduckgo.com yahoo.com ecosia.org",
  social: "facebook.com instagram.com tiktok.com linkedin.com youtube.com youtu.be x.com t.co twitter.com reddit.com pinterest.com",
};
const names: Record<string, string> = { "chat.openai.com": "chatgpt", "youtu.be": "youtube", "t.co": "x", "twitter.com": "x" };

export function sourceFrom({ url, referrer }: { url: string; referrer: string }): Source {
  const landing = urlOf(url);
  const params = landing?.searchParams;
  const source = label(params?.get("utm_source"));
  const medium = label(params?.get("utm_medium"));
  const campaign = label(params?.get("utm_campaign"));
  if (source) return { source, medium: medium || "none", campaign };
  if (["gclid", "gbraid", "wbraid"].some(key => Boolean(params?.get(key)))) return { source: "google", medium: "cpc", campaign };
  const host = urlOf(referrer)?.hostname.toLowerCase();
  if (!host || excluded(host, landing?.hostname ?? "")) return direct;
  for (const [medium, domains] of Object.entries(referrers)) {
    const domain = domains.split(" ").find(domain => known(host, domain));
    if (domain) return { source: names[domain] ?? domain.split(".")[0], medium, campaign };
  }
  if (/^(?:[a-z0-9-]+\.)*google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host)) return { source: "google", medium: "organic", campaign };
  return label(host) ? { source: host, medium: "referral", campaign } : direct;
}

function readVisit(input: unknown, now: number): SourceVisit | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Partial<SourceVisit>;
  const source = label(row.source), medium = label(row.medium), campaign = label(row.campaign);
  const at = typeof row.at === "string" ? Date.parse(row.at) : NaN;
  if (!source || !medium || row.source !== source || row.medium !== medium || row.campaign !== campaign ||
      !Number.isFinite(at) || at > now + 60_000 || at < now - SOURCE_MAX_AGE * 1000) return null;
  return { source, medium, campaign, at: new Date(at).toISOString() };
}

export function parseSource(value: string | undefined, now: number): Attribution | null {
  if (!value || value.length > 2000) return null;
  try {
    const row = JSON.parse(decodeURIComponent(value));
    if (row?.v !== 1) return null;
    const first = readVisit(row.first, now), last = readVisit(row.last, now);
    return first && last && first.at <= last.at ? { v: 1, first, last } : null;
  } catch { return null; }
}

export function updateSource(previous: Attribution | null, source: Source, now: number): Attribution {
  const visit = { ...source, at: new Date(now).toISOString() };
  if (!previous) return { v: 1, first: visit, last: visit };
  if (source.source === "direct") return previous;
  return { ...previous, last: visit };
}
