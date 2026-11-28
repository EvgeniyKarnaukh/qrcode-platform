/**
 * redirect: what happens when someone scans /qr/<slug>.
 * Pure domain code only, so it runs in the Cloudflare Worker and in Next.js.
 */
export type {
  CodeStatus,
  ContentType,
  RedirectRecord,
} from "./domain/record.ts";
export {
  CODE_STATUSES,
  CONTENT_TYPES,
  REDIRECT_RECORD_VERSION,
  kvKeyForSlug,
  parseRedirectRecord,
} from "./domain/record.ts";
export type { RedirectDecision } from "./domain/resolve.ts";
export { resolveRedirect } from "./domain/resolve.ts";
