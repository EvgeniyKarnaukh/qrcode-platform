export type DestinationIssue =
  | "empty"
  | "too-long"
  | "control-characters"
  | "not-http"
  | "not-https"
  | "credentials"
  | "incomplete-host"
  | "invalid";

/** Adds https:// when the scheme is missing. An explicit http:// is kept, so validation can reject it. */
export function normalizeHttpUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Dynamic codes (we redirect) accept only https: a scanner must never land on an
 * unencrypted page through our link. Free static codes may pass `{ httpsOnly: false }`.
 */
export function getDestinationIssue(value: string, options: { httpsOnly?: boolean } = {}): DestinationIssue | null {
  const httpsOnly = options.httpsOnly ?? true;
  if (!value.trim()) return "empty";
  if (value.length > 2048) return "too-long";
  if (/[\u0000-\u001f\u007f]/.test(value)) return "control-characters";
  try {
    const parsed = new URL(normalizeHttpUrl(value));
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "not-http";
    if (httpsOnly && parsed.protocol === "http:") return "not-https";
    // "https://bank.com@evil.example" shows a trusted name but opens another site: a classic phishing trick.
    if (parsed.username || parsed.password) return "credentials";
    if (!parsed.hostname.includes(".") && parsed.hostname !== "localhost") return "incomplete-host";
    // A typo like "yourcafe.com2" would print a code that never opens: the last label must be a real TLD shape.
    const tld = parsed.hostname.split(".").pop() ?? "";
    if (parsed.hostname !== "localhost" && !/^([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/i.test(tld)) return "incomplete-host";
    return null;
  } catch {
    return "invalid";
  }
}
