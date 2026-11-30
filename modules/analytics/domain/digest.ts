import { utcDay } from "./scan.ts";

/**
 * Weekly digest: sent on Mondays for the previous Monday–Sunday (UTC).
 * `week` is the Monday that starts the reported week; it is stored as
 * `last_sent_week` so a repeated cron run never sends the same week twice.
 */
export interface DigestWeek {
  week: string;
  from: string;
  to: string;
  previousFrom: string;
  previousTo: string;
}

export function lastFullWeek(now: Date): DigestWeek {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const sinceMonday = (today.getUTCDay() + 6) % 7;
  const thisMonday = addDays(today, -sinceMonday);
  const from = addDays(thisMonday, -7);
  return {
    week: utcDay(from),
    from: utcDay(from),
    to: utcDay(addDays(thisMonday, -1)),
    previousFrom: utcDay(addDays(from, -7)),
    previousTo: utcDay(addDays(from, -1)),
  };
}

function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setUTCDate(out.getUTCDate() + n);
  return out;
}

export interface DigestCodeLine {
  name: string;
  link: string;
  scans: number;
  previous: number;
}

export interface DigestContent {
  total: number;
  previousTotal: number;
  codes: DigestCodeLine[];
  /** Codes beyond the list limit. */
  more: number;
}

export const DIGEST_CODE_LIMIT = 10;

/** Busiest codes first; codes with no scans in either week are left out. */
export function buildDigest(lines: DigestCodeLine[]): DigestContent {
  const active = lines
    .filter((l) => l.scans > 0 || l.previous > 0)
    .sort((a, b) => b.scans - a.scans || b.previous - a.previous || a.name.localeCompare(b.name));
  return {
    total: active.reduce((s, l) => s + l.scans, 0),
    previousTotal: active.reduce((s, l) => s + l.previous, 0),
    codes: active.slice(0, DIGEST_CODE_LIMIT),
    more: Math.max(0, active.length - DIGEST_CODE_LIMIT),
  };
}

/** Change against the week before, in whole percent; null when there is nothing to compare with. */
export function weekChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}
