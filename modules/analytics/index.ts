/**
 * analytics: scan counts by day, country and device (ADR 0008).
 * Pure domain code only, so the redirect and scans Workers can use it.
 */
export type { Device, OperatingSystem, ScanEvent, ScanReceipt } from "./domain/scan.ts";
export {
  DEVICES,
  OPERATING_SYSTEMS,
  UNKNOWN_COUNTRY,
  deviceFromUserAgent,
  isBot,
  normalizeCountry,
  osFromUserAgent,
  parseScanEvent,
  scanEventFrom,
  utcDay,
} from "./domain/scan.ts";
export type { CodeStats, DailyCount, Period, Share } from "./domain/stats.ts";
export { PERIODS, daysBetween, parsePeriod, percent, periodStart, summarize } from "./domain/stats.ts";
export type { DigestCodeLine, DigestContent, DigestWeek } from "./domain/digest.ts";
export { DIGEST_CODE_LIMIT, buildDigest, lastFullWeek, weekChange } from "./domain/digest.ts";
export type { AdvancedPeriod } from "./domain/stats.ts";
export { ADVANCED_PERIODS, parseAdvancedPeriod, comparisonPeriods, compareScanPeriods, dailyScansCsv } from "./domain/stats.ts";
