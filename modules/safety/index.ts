/**
 * safety: protection against phishing and malware behind our codes.
 * Google link checks, abuse reports (answered within 24 hours) and the moderation
 * log. Pausing a code is the abuse exception of ADR 0003. Server code in ./server.ts.
 */
export type { LinkProvider, LinkVerdict } from "./domain/link-check.ts";
export { threatLabel } from "./domain/link-check.ts";
export type { ReportCategory, ReportInput, ReportIssue, ValidReport } from "./domain/report.ts";
export {
  REPORT_CATEGORIES,
  REPORT_DETAILS_MAX,
  REPORT_RESPONSE_HOURS,
  REPORTS_PER_IP_PER_HOUR,
  hoursUntilDue,
  slugFromReportedCode,
  validateReport,
} from "./domain/report.ts";
