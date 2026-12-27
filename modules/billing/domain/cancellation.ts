import type { BillingPeriod } from "./subscriptions.ts";

/**
 * Cancelling a contract within 14 days (Consumer Rights Act 2022, Part 5). The buyer pays for what
 * they used: for each payment the larger share of days or of codes (founder's decision, 27 Dec 2026).
 * Codes that were made stay theirs and keep working (ADR 0003), so they are never refunded.
 */

/** One payment of the contract, as billing_start_withdrawal stores it. */
export interface CancellationPart {
  source: string;
  /** Stripe payment intent. Null when nothing was paid by card. */
  payment: string | null;
  /** Cents. */
  paid: number;
  paidAt: string;
  /** Null for a pack: only codes count, a pack has no running time. */
  period: BillingPeriod | null;
  /** Credits this payment gave, and how many of them became codes. */
  codes: number;
  used: number;
  currency: string | null;
}

export interface CancellationQuote {
  paid: number;
  kept: number;
  refund: number;
  currency: string;
  codes: number;
  used: number;
  /** What decided the amount we keep. `mixed`: several payments, so neither count alone explains it. */
  basis: "nothing" | "codes" | "days" | "mixed";
  days: number;
  periodDays: number;
}

const DAY = 86_400_000;

function periodDays(paidAt: string, period: BillingPeriod): number {
  const start = new Date(paidAt);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + (period === "yearly" ? 12 : 1));
  // 31 January plus a month must not run into March.
  if (end.getUTCDate() !== start.getUTCDate()) end.setUTCDate(0);
  return Math.round((end.getTime() - start.getTime()) / DAY);
}

/** Full days between two moments. A day that has begun is not charged. */
const fullDays = (from: string, to: number) => Math.max(0, Math.floor((to - Date.parse(from)) / DAY));

/** Cents we keep of one payment. */
function keptOf(part: CancellationPart, parts: CancellationPart[], at: Date): { kept: number; by: CancellationQuote["basis"] } {
  // A later payment that brought new codes began a new period (codesForInvoice): this one ended there.
  const next = parts.filter((p) => p.codes > 0).map((p) => Date.parse(p.paidAt)).filter((time) => time > Date.parse(part.paidAt));
  const days = fullDays(part.paidAt, Math.min(at.getTime(), ...next));
  const byCodes = part.codes > 0 ? Math.min(1, part.used / part.codes) : 0;
  const byDays = part.period ? Math.min(1, days / periodDays(part.paidAt, part.period)) : 0;
  const share = Math.max(byCodes, byDays);
  // A refund in full would stop the codes made from this payment (ADR 0003), so one used code always keeps a cent.
  const kept = Math.min(part.paid, Math.max(part.used > 0 ? 1 : 0, Math.round(part.paid * share)));
  return { kept, by: share === 0 ? "nothing" : byCodes >= byDays ? "codes" : "days" };
}

/** Cents to send back for one payment of the contract. */
export const refundOfPart = (part: CancellationPart, parts: CancellationPart[], at: Date): number => part.paid - keptOf(part, parts, at).kept;

export function quoteOf(parts: CancellationPart[], at: Date): CancellationQuote {
  const charged = parts.filter((part) => part.paid > 0);
  const results = charged.map((part) => keptOf(part, parts, at));
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
  const paid = sum(charged.map((p) => p.paid));
  const kept = sum(results.map((r) => r.kept));
  const only = charged.length === 1 ? charged[0] : null;
  return {
    paid,
    kept,
    refund: paid - kept,
    currency: charged[0]?.currency ?? "eur",
    codes: sum(parts.map((p) => p.codes)),
    used: sum(parts.map((p) => p.used)),
    basis: kept === 0 ? "nothing" : only ? results[0].by : "mixed",
    days: only ? fullDays(only.paidAt, at.getTime()) : 0,
    periodDays: only?.period ? periodDays(only.paidAt, only.period) : 0,
  };
}

// The 14 days (s. 113). The day of the contract does not count, and a period that would end on a
// weekend or public holiday runs to the next working day (Regulation (EEC, Euratom) No 1182/71).

const iso = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (day: string, days: number) => iso(new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY));
const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();
const dublinDay = (at: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Dublin" }).format(at);

function easterMonday(year: number): string {
  // Gregorian computus (Meeus/Jones/Butcher).
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return addDays(iso(new Date(Date.UTC(year, month - 1, day))), 1);
}

/** Public holidays in Ireland. */
function isHoliday(day: string): boolean {
  const [year, month, date] = day.split("-").map(Number);
  if (["01-01", "03-17", "12-25", "12-26"].includes(day.slice(5)) || day === easterMonday(year)) return true;
  if (weekday(day) !== 1) return false;
  if (month === 2) return date <= 7; // St Brigid's Day; on a Friday 1 February it is that Friday instead
  if ([5, 6, 8].includes(month)) return date <= 7;
  return month === 10 && date > 24;
}

/** The last day, in Ireland, on which a contract of this moment can still be cancelled. YYYY-MM-DD. */
export function lastCancelDay(concludedAt: string): string {
  let day = addDays(dublinDay(new Date(concludedAt)), 14);
  const closed = (d: string) => weekday(d) === 0 || weekday(d) === 6 || isHoliday(d) || (d.endsWith("-02-01") && weekday(d) === 5);
  while (closed(day)) day = addDays(day, 1);
  return day;
}

export const canStillCancel = (concludedAt: string, at: Date): boolean => dublinDay(at) <= lastCancelDay(concludedAt);

// The statement itself.

export const CANCEL_CONTRACTS = ["business", "agency", "pack", "other"] as const;
export type CancelContract = (typeof CANCEL_CONTRACTS)[number];
export type StatementIssue = "name" | "email" | "contract";

export interface Statement {
  name: string;
  email: string;
}

/** The name goes into an email we send to an address a stranger may have typed: no links in it. */
export function parseStatement(input: { name: string; email: string }): { ok: true; value: Statement } | { ok: false; issue: StatementIssue } {
  const name = input.name.replace(/\s+/g, " ").trim();
  if (!name || name.length > 100 || /https?:|www\.|\/\/|[<>]/i.test(name)) return { ok: false, issue: "name" };
  const email = input.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return { ok: false, issue: "email" };
  return { ok: true, value: { name, email } };
}

export const isCancelContract = (value: unknown): value is CancelContract =>
  typeof value === "string" && (CANCEL_CONTRACTS as readonly string[]).includes(value);
