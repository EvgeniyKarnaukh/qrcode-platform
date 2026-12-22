import type { Device, OperatingSystem } from "./scan.ts";
import { utcDay } from "./scan.ts";

/** One row of `scan_daily`. */
export interface DailyCount {
  day: string;
  country: string;
  device: Device;
  os: OperatingSystem;
  scans: number;
}

export interface Share<K extends string = string> {
  key: K;
  scans: number;
}

export interface CodeStats {
  from: string;
  to: string;
  total: number;
  /** Every day of the period, oldest first, zero-filled. */
  byDay: { day: string; scans: number }[];
  byCountry: Share[];
  byDevice: Share<Device>[];
  byOs: Share<OperatingSystem>[];
}

export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

export function parsePeriod(value: unknown): Period {
  const n = Number(value);
  return (PERIODS as readonly number[]).includes(n) ? (n as Period) : 30;
}

/** First UTC day of a period of `days` days ending today (inclusive). */
export function periodStart(days: number, today: Date): string {
  const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - (days - 1));
  return utcDay(d);
}

export function daysBetween(from: string, to: string): string[] {
  const out: string[] = [];
  const d = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  while (d <= end && out.length < 400) {
    out.push(utcDay(d));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

function shares<K extends string>(rows: DailyCount[], pick: (r: DailyCount) => K): Share<K>[] {
  const map = new Map<K, number>();
  for (const r of rows) map.set(pick(r), (map.get(pick(r)) ?? 0) + r.scans);
  return [...map.entries()]
    .map(([key, scans]) => ({ key, scans }))
    .sort((a, b) => b.scans - a.scans || a.key.localeCompare(b.key));
}

/** Folds daily rows into what the stats page shows. */
export function summarize(rows: DailyCount[], from: string, to: string): CodeStats {
  const inRange = rows.filter((r) => r.day >= from && r.day <= to);
  const perDay = new Map<string, number>();
  for (const r of inRange) perDay.set(r.day, (perDay.get(r.day) ?? 0) + r.scans);
  return {
    from,
    to,
    total: inRange.reduce((sum, r) => sum + r.scans, 0),
    byDay: daysBetween(from, to).map((day) => ({ day, scans: perDay.get(day) ?? 0 })),
    byCountry: shares(inRange, (r) => r.country),
    byDevice: shares(inRange, (r) => r.device),
    byOs: shares(inRange, (r) => r.os),
  };
}

/** Whole-number percentage that never shows 0 % for a non-zero share. */
export function percent(part: number, total: number): number {
  if (total <= 0 || part <= 0) return 0;
  return Math.max(1, Math.round((part / total) * 100));
}

export const ADVANCED_PERIODS = [7, 30, 90, 180, 365] as const;
export type AdvancedPeriod = (typeof ADVANCED_PERIODS)[number];
export function parseAdvancedPeriod(value: unknown): AdvancedPeriod {
  const n = Number(value);
  return (ADVANCED_PERIODS as readonly number[]).includes(n) ? n as AdvancedPeriod : 30;
}

/** Two consecutive equal-length UTC windows, including today in the latest one. */
export function comparisonPeriods(days: AdvancedPeriod, now: Date) {
  const previousEnd = new Date(`${periodStart(days + 1, now)}T00:00:00Z`);
  return {
    from: periodStart(days, now), to: utcDay(now),
    previousFrom: periodStart(days, previousEnd), previousTo: utcDay(previousEnd),
  };
}
export function compareScanPeriods(current: number, previous: number) {
  return { previous, change: previous === 0 ? null : Math.round((current - previous) / previous * 100) };
}
export function dailyScansCsv(rows: readonly { day: string; scans: number }[]): string {
  return "\uFEFFday,scans\r\n" + rows.map(r => `${r.day},${r.scans}\r\n`).join("");
}
