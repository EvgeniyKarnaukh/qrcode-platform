/**
 * One scan as it travels from the edge to the database.
 * Codex rule "minimal data": no IP, no full user agent, no time finer than a day.
 * The user agent is reduced to a device class and an OS family at the edge and then dropped.
 */
export const DEVICES = ["mobile", "tablet", "desktop", "other"] as const;
export type Device = (typeof DEVICES)[number];

export const OPERATING_SYSTEMS = ["ios", "android", "windows", "macos", "linux", "other"] as const;
export type OperatingSystem = (typeof OPERATING_SYSTEMS)[number];

/** Unknown country. Cloudflare also uses XX and T1 (Tor); both become XX. */
export const UNKNOWN_COUNTRY = "XX";

export interface ScanEvent {
  codeId: string;
  /** UTC day, YYYY-MM-DD. */
  day: string;
  /** ISO 3166-1 alpha-2, or XX. */
  country: string;
  device: Device;
  os: OperatingSystem;
}

/** What the database function `analytics_record_scans` takes: the event plus a unique id for de-duplication. */
export interface ScanReceipt extends ScanEvent {
  id: string;
}

const BOT =
  /bot\b|crawler|spider|crawl|slurp|facebookexternalhit|facebookcatalog|whatsapp|telegrambot|slackbot|discordbot|twitterbot|linkedinbot|skypeuripreview|embedly|preview|headless|lighthouse|pingdom|uptime|monitor|curl\/|wget\/|python-requests|python-urllib|go-http-client|okhttp|java\/|httpclient|axios|node-fetch|undici|scrapy|feedfetcher/i;

/** Link previews, crawlers and scripts are not people scanning a code. */
export function isBot(userAgent: string): boolean {
  if (!userAgent.trim()) return true;
  return BOT.test(userAgent);
}

export function deviceFromUserAgent(userAgent: string): Device {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|kindle|silk|playbook/.test(ua) || (/android/.test(ua) && !/mobile/.test(ua))) return "tablet";
  if (/iphone|ipod|android|mobile|windows phone|blackberry|opera mini/.test(ua)) return "mobile";
  if (/windows nt|macintosh|mac os x|x11|linux|cros/.test(ua)) return "desktop";
  return "other";
}

export function osFromUserAgent(userAgent: string): OperatingSystem {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod|ios\b/.test(ua)) return "ios";
  if (/android/.test(ua)) return "android";
  if (/windows/.test(ua)) return "windows";
  if (/macintosh|mac os x/.test(ua)) return "macos";
  if (/linux|x11|cros/.test(ua)) return "linux";
  return "other";
}

export function normalizeCountry(value: string | null | undefined): string {
  const c = (value ?? "").toUpperCase();
  return /^[A-Z]{2}$/.test(c) && c !== "T1" ? c : UNKNOWN_COUNTRY;
}

export const utcDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * Turns a request into a scan event, or null when it should not be counted
 * (a bot, a HEAD request, or a code whose owner turned counting off).
 */
export function scanEventFrom(input: {
  codeId: string;
  analytics: boolean;
  method: string;
  userAgent: string | null;
  country: string | null | undefined;
  now: Date;
}): ScanEvent | null {
  if (!input.analytics || input.method !== "GET") return null;
  const ua = input.userAgent ?? "";
  if (isBot(ua)) return null;
  return {
    codeId: input.codeId,
    day: utcDay(input.now),
    country: normalizeCountry(input.country),
    device: deviceFromUserAgent(ua),
    os: osFromUserAgent(ua),
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Validates a queue message body before it reaches the database. */
export function parseScanEvent(raw: unknown): ScanEvent | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.codeId !== "string" || !UUID.test(r.codeId)) return null;
  if (typeof r.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.day)) return null;
  if (typeof r.country !== "string") return null;
  if (!DEVICES.includes(r.device as Device)) return null;
  if (!OPERATING_SYSTEMS.includes(r.os as OperatingSystem)) return null;
  return { codeId: r.codeId, day: r.day, country: normalizeCountry(r.country), device: r.device as Device, os: r.os as OperatingSystem };
}
