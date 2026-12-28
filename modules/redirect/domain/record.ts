/**
 * The record the edge redirect layer reads for one short link.
 * Stored in Cloudflare KV under `code:<slug>`; Supabase stays the source of truth.
 * Bump `v` when the shape changes so old and new workers can tell records apart.
 */
export const REDIRECT_RECORD_VERSION = 1 as const;

/**
 * `active` and `archived` both resolve. Archive only hides a code from the
 * dashboard. Only the statuses below stop a code, and each one is an explicit
 * exception to the "your QR code will never stop working" promise:
 * a refund, a payment dispute, or a block for abuse.
 */
export const CODE_STATUSES = [
  "active",
  "archived",
  "blocked",
  "refunded",
  "disputed",
] as const;
export type CodeStatus = (typeof CODE_STATUSES)[number];

export const CONTENT_TYPES = [
  "url",
  "text",
  "wifi",
  "vcard",
  "email",
  "phone",
  "sms",
  "whatsapp",
  "location",
  "page",
] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

/**
 * Owner of a code whose account was deleted. An empty string, not null, so Workers deployed
 * before this value existed read the record too. It never equals a real account id.
 */
export const NO_OWNER = "";

export interface RedirectRecord {
  v: typeof REDIRECT_RECORD_VERSION;
  codeId: string;
  /** NO_OWNER when the account was deleted: the code keeps redirecting. */
  ownerId: string;
  status: CodeStatus;
  contentType: ContentType;
  /** Absolute http(s) URL for `url` codes; null for content codes. */
  destination: string | null;
  /** ISO time of the last change in Supabase; used by the daily reconciliation. */
  updatedAt: string;
  /**
   * `false` when the owner turned scan counting off (ADR 0008). Absent means on,
   * so records written before this field existed keep counting. Optional, so `v` stays 1.
   */
  analytics?: false;
  /**
   * Customer domains this code was given as its address, now or earlier (ADR 0015). Absent when
   * it only ever used ltqr.net. Never limits ltqr.net itself.
   */
  hosts?: string[];
}

export const kvKeyForSlug = (slug: string) => `code:${slug}`;

export function parseRedirectRecord(raw: unknown): RedirectRecord | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== REDIRECT_RECORD_VERSION) return null;
  if (typeof r.codeId !== "string" || typeof r.ownerId !== "string") return null;
  if (!CODE_STATUSES.includes(r.status as CodeStatus)) return null;
  if (!CONTENT_TYPES.includes(r.contentType as ContentType)) return null;
  if (r.destination !== null && typeof r.destination !== "string") return null;
  if (typeof r.updatedAt !== "string") return null;
  // An odd `analytics` value never rejects a record: counting must not stop a redirect.
  return r as unknown as RedirectRecord;
}
