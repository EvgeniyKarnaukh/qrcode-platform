/**
 * Public API v1 (ADR 0011): pure rules shared by the route handlers and tests.
 * Keys belong to an account (the paying user, ADR 0010), never to a team member.
 */

/** `ltqr_sk_` + 32 random bytes in base64url. Only the SHA-256 is stored; the first 12 characters are shown. */
export const KEY_PREFIX = "ltqr_sk_";
export const KEY_PATTERN = /^ltqr_sk_[A-Za-z0-9_-]{43}$/;
export const KEY_DISPLAY_LENGTH = 12;
export const MAX_KEYS_PER_ACCOUNT = 10;
export const KEY_NAME_MAX = 60;

export const isKeyShaped = (value: unknown): value is string => typeof value === "string" && KEY_PATTERN.test(value);

/** Reads `Authorization: Bearer <key>`. Anything else is no key. */
export function bearerKey(header: string | null | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  return match && isKeyShaped(match[1]) ? match[1] : null;
}

export function normalizeKeyName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim();
  return name.length >= 1 && name.length <= KEY_NAME_MAX ? name : null;
}

export const API_ERRORS = {
  unauthorized: { status: 401, message: "Missing or invalid API key. Send Authorization: Bearer ltqr_sk_…" },
  plan_required: { status: 403, message: "The API is part of the Agency plan. Codes keep working without it." },
  rate_limited: { status: 429, message: "Daily request limit reached. It resets at 00:00 UTC." },
  not_found: { status: 404, message: "No such code in this account." },
  invalid_request: { status: 400, message: "The request is not valid." },
  unsafe_destination: { status: 422, message: "Google lists this link as unsafe (phishing or malware)." },
  not_enough_credits: { status: 402, message: "Not enough code credits. Buy a pack or wait for your plan's monthly codes." },
  conflict: { status: 409, message: "This code cannot be changed (it is paused, refunded or disputed)." },
  server_error: {
    status: 500,
    message: "Something went wrong on our side. Retry with the same Idempotency-Key, or check GET /codes before creating again.",
  },
  idempotency_conflict: {
    status: 409,
    message: "A request with this Idempotency-Key is still running or stopped midway. Check GET /codes before retrying.",
  },
} as const;
export type ApiErrorCode = keyof typeof API_ERRORS;

/** Page size for lists. */
export const DEFAULT_LIMIT = 50;
export const MAX_LIMIT = 200;

export function parseLimit(value: string | null): number | null {
  if (value === null || value === "") return DEFAULT_LIMIT;
  if (!/^\d{1,4}$/.test(value)) return null;
  const n = Number(value);
  return n >= 1 && n <= MAX_LIMIT ? n : null;
}

/** Only strict ISO timestamps go into a cursor (they end up inside a database filter). */
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;

/** Opaque cursor: the created_at and id of the last item, base64url JSON. */
export interface Cursor {
  createdAt: string;
  id: string;
}

export function encodeCursor(cursor: Cursor): string {
  return Buffer.from(JSON.stringify([cursor.createdAt, cursor.id])).toString("base64url");
}

export function decodeCursor(value: string | null): Cursor | null | "invalid" {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      Array.isArray(parsed) &&
      parsed.length === 2 &&
      typeof parsed[0] === "string" &&
      ISO_TIMESTAMP.test(parsed[0]) &&
      typeof parsed[1] === "string" &&
      /^[0-9a-f-]{36}$/i.test(parsed[1])
    ) {
      return { createdAt: parsed[0], id: parsed[1] };
    }
  } catch {
    // fall through
  }
  return "invalid";
}

/** Most codes one POST /v1/codes may create. */
export const MAX_CREATE = 100;

/** Idempotency-Key header for POST /codes: 8–100 visible ASCII characters. */
export function idempotencyKey(header: string | null): string | null | "invalid" {
  if (header === null) return null;
  return /^[\x21-\x7e]{8,100}$/.test(header) ? header : "invalid";
}

/** UTC days after `lastSent` up to `yesterday`, at most `max` (oldest first). */
export function missedDays(lastSent: string | null, yesterday: string, max = 7): string[] {
  const end = Date.parse(`${yesterday}T00:00:00Z`);
  const firstAllowed = end - (max - 1) * 86_400_000;
  const start = lastSent ? Math.max(Date.parse(`${lastSent}T00:00:00Z`) + 86_400_000, firstAllowed) : end;
  const days: string[] = [];
  for (let t = start; t <= end; t += 86_400_000) days.push(new Date(t).toISOString().slice(0, 10));
  return days;
}

export interface CreateCodeInput {
  destination: string;
  name: string | null;
}

/** Accepts `{ destination, name? }` or `{ codes: [{ destination, name? }, …] }`. */
export function parseCreateBody(body: unknown): CreateCodeInput[] | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const record = body as Record<string, unknown>;
  const list = Array.isArray(record.codes) ? record.codes : "destination" in record ? [record] : null;
  if (!list || list.length === 0 || list.length > MAX_CREATE) return null;
  const items: CreateCodeInput[] = [];
  for (const entry of list) {
    if (typeof entry !== "object" || entry === null) return null;
    const { destination, name } = entry as Record<string, unknown>;
    if (typeof destination !== "string" || destination.length > 2048) return null;
    if (name !== undefined && name !== null && (typeof name !== "string" || name.length > 120)) return null;
    items.push({ destination, name: typeof name === "string" ? name : null });
  }
  return items;
}

export interface UpdateCodeInput {
  destination?: string;
  name?: string | null;
  archived?: boolean;
}

/** PATCH body: any of `destination`, `name` (null clears), `archived`. Unknown keys are refused. */
export function parseUpdateBody(body: unknown): UpdateCodeInput | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const record = body as Record<string, unknown>;
  const allowed = new Set(["destination", "name", "archived"]);
  if (Object.keys(record).some((key) => !allowed.has(key)) || Object.keys(record).length === 0) return null;
  const out: UpdateCodeInput = {};
  if ("destination" in record) {
    if (typeof record.destination !== "string" || record.destination.length > 2048) return null;
    out.destination = record.destination;
  }
  if ("name" in record) {
    if (record.name !== null && (typeof record.name !== "string" || record.name.length > 120)) return null;
    out.name = record.name as string | null;
  }
  if ("archived" in record) {
    if (typeof record.archived !== "boolean") return null;
    out.archived = record.archived;
  }
  return out;
}

/**
 * Webhook URLs: HTTPS on a public host name only, so the server never calls itself or a
 * private network (SSRF). IP literals and local names are refused.
 */
export function webhookUrlIssue(value: unknown): "invalid" | "https-only" | "private-host" | null {
  if (typeof value !== "string" || value.length > 2048) return "invalid";
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return "invalid";
  }
  if (url.protocol !== "https:") return "https-only";
  if (url.username || url.password) return "invalid";
  if (url.port && url.port !== "443") return "private-host";
  // "localhost." is the same host as "localhost": drop one trailing dot before the checks.
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (host.endsWith(".")) return "private-host";
  if (
    !host.includes(".") ||
    host.startsWith("[") ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
    /^(0x[0-9a-f]+|\d+)$/.test(host) ||
    /(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain|test|invalid|example)$/.test(host) ||
    host.endsWith(".arpa")
  ) {
    return "private-host";
  }
  return null;
}

export const WEBHOOK_EVENTS = ["scans.daily"] as const;
export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];
/** An endpoint that keeps failing is switched off; the owner can turn it on again. */
export const WEBHOOK_MAX_FAILURES = 7;
export const MAX_WEBHOOKS_PER_ACCOUNT = 5;

/** Signature header value, like Stripe's: `t=<unix seconds>,v1=<hex HMAC-SHA256 of "t.body">`. */
export const signatureHeader = (timestamp: number, hexMac: string) => `t=${timestamp},v1=${hexMac}`;
export const signedPayload = (timestamp: number, body: string) => `${timestamp}.${body}`;
