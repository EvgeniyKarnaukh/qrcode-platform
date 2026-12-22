import type { RedirectRecord } from "./record.ts";

/**
 * Customers' own domains for short links (ADR 0015). A code opens on a customer domain when
 * its owner connected that domain, or when the code itself was given that address. Anything
 * else must not open there: otherwise a stranger's link could borrow a brand's name.
 */
export interface LinkHostRecord {
  v: 1;
  accountId: string;
}

/** Tells the app which customer domain the visitor scanned. Set by the Worker only. */
export const LINK_HOST_HEADER = "x-ltqr-link-host";

export const kvKeyForHost = (host: string) => `host:${host}`;

export function parseLinkHostRecord(raw: unknown): LinkHostRecord | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  return r.v === 1 && typeof r.accountId === "string" ? (r as unknown as LinkHostRecord) : null;
}

export function opensOnHost(record: RedirectRecord, host: string, domain: LinkHostRecord | null): boolean {
  if (Array.isArray(record.hosts) && record.hosts.includes(host)) return true;
  return domain !== null && domain.accountId === record.ownerId;
}
