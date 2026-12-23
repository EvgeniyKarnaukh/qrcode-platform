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
  NO_OWNER,
  REDIRECT_RECORD_VERSION,
  kvKeyForSlug,
  parseRedirectRecord,
} from "./domain/record.ts";
export type { LinkHostRecord } from "./domain/link-host.ts";
export { LINK_HOST_HEADER, kvKeyForHost, opensOnHost, parseLinkHostRecord } from "./domain/link-host.ts";
export type { RedirectDecision } from "./domain/resolve.ts";
export { resolveRedirect } from "./domain/resolve.ts";
export { scanPage } from "./domain/scan-page.ts";
export type { EdgeMetadata, ReconcilePlan } from "./domain/edge-sync.ts";
export {
  EDGE_HEALTH_KEY,
  KV_WRITE_ATTEMPTS,
  QUEUE_ALERT_ATTEMPTS,
  edgeMetadataFor,
  inlineBackoffMs,
  isRetryableStatus,
  planReconcile,
  queueBackoffMinutes,
} from "./domain/edge-sync.ts";
