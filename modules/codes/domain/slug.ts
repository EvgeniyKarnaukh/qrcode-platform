/** Paths that must never become short-link slugs. */
const RESERVED_SLUGS = new Set([
  "admin", "api", "app", "auth", "contact", "create", "dashboard", "login", "pricing", "privacy", "qr",
  "refund-policy", "terms",
]);

/** No 0/o, 1/l/i: easier to read when someone types a printed code by hand. */
const SLUG_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export type SlugIssue = "empty" | "too-short" | "reserved";

export function getSlugIssue(value: string): SlugIssue | null {
  const slug = normalizeSlug(value);
  if (!slug) return "empty";
  if (slug.length < 4) return "too-short";
  if (RESERVED_SLUGS.has(slug)) return "reserved";
  return null;
}

/** Random 7-character slug. Uses crypto so it works in Node, browsers and Workers. */
export function createRandomSlug(length = 7): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => SLUG_ALPHABET.charAt(b % SLUG_ALPHABET.length)).join("");
}
