/** redirect (server only): keeps the edge copy of each code in Cloudflare KV. */
export type { EdgeWriteResult } from "./server/edge-sync.ts";
export {
  isEdgeConfigured,
  listEdgeRecords,
  publishLinkHost,
  publishRedirectRecord,
  removeLinkHost,
  stampEdgeHealth,
  writeRedirectRecords,
} from "./server/edge-sync.ts";
