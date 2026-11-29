/** codes (server only): storage of dynamic codes. Every write also updates the edge (KV). */
export type { Code } from "./server/repository.ts";
export {
  activatePaidCode,
  createPendingCode,
  getCodeById,
  getCodeBySlug,
  listCodesForOwner,
  restoreDisputedCode,
  stopCodeForPayment,
  toRedirectRecord,
  updateOwnedCode,
} from "./server/repository.ts";
export { isShortLinkBaseConfigured, shortLinkBase, shortLinkFor } from "./server/short-link.ts";
