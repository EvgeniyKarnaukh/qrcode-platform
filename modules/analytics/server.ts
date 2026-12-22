/** analytics (server only): counting scans, reading stats, weekly digest. */
export { recordScans } from "./server/record.ts";
export { getCodeStats, getScanTotals, scanTotalsOnDay } from "./server/stats.ts";
export { getDigestEnabled, setDigestEnabled, unsubscribeToken, verifyUnsubscribeToken } from "./server/settings.ts";
export type { DigestRunResult } from "./server/digest.ts";
export { sendWeeklyDigests } from "./server/digest.ts";
export { getAdvancedCodeStats, scanHistory } from "./server/history.ts";
