import "server-only";
import { codeIdsPaidWithCredits, creditBalance, spendCreditsForCodes } from "@/modules/billing/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName, type DestinationIssue } from "@/modules/codes";
import { activatePaidCodes, createPendingCodes, unfinishedBatchCodeIds } from "@/modules/codes/server";
import type { ContentType } from "@/modules/redirect";
import { unsafeDestinations } from "@/modules/safety/server";
import { parseCodeList, type ListIssue } from "../domain/csv.ts";

export interface RowProblem {
  line: number;
  value: string;
  /** "unsafe": Google lists the page as phishing or malware (ADR 0007). */
  issue: DestinationIssue | "unsafe";
}

export type BulkCreateResult =
  | { ok: true; batchId: string; created: number }
  | { ok: false; reason: ListIssue }
  | { ok: false; reason: "invalid-rows"; problems: RowProblem[] }
  | { ok: false; reason: "not-enough-credits"; balance: number; needed: number };

/**
 * Makes permanent codes from the account's credits: a pasted list, a CSV file, or one link.
 * All or nothing: if one row is wrong or credits run short, no code is made and no credit is taken.
 */
export async function createCodesFromList(userId: string, text: string): Promise<BulkCreateResult> {
  const parsed = parseCodeList(text);
  if (parsed.issue) return { ok: false, reason: parsed.issue };

  const problems: RowProblem[] = [];
  const items = parsed.rows.map((row) => {
    const issue = getDestinationIssue(row.destination);
    if (issue) problems.push({ line: row.line, value: row.destination, issue });
    return { destination: normalizeHttpUrl(row.destination), name: normalizeName(row.name) };
  });
  if (problems.length > 0) return { ok: false, reason: "invalid-rows", problems };

  const unsafe = await unsafeDestinations(items.map((item) => item.destination), "bulk");
  if (unsafe.size > 0) {
    const flagged = parsed.rows
      .map((row, i) => ({ line: row.line, value: row.destination, issue: "unsafe" as const, url: items[i].destination }))
      .filter((row) => unsafe.has(row.url))
      .map(({ line, value, issue }) => ({ line, value, issue }));
    return { ok: false, reason: "invalid-rows", problems: flagged };
  }
  return createCodesFromCredits(userId, items);
}

/** Same as createCodesFromList for rows that are already checked. */
export async function createCodesFromCredits(
  userId: string,
  items: { destination: string; name: string | null; style?: object | null; contentType?: ContentType }[],
): Promise<BulkCreateResult> {
  const balance = await creditBalance(userId);
  if (balance < items.length) return { ok: false, reason: "not-enough-credits", balance, needed: items.length };

  // 1. Reserve slugs (pending codes never resolve). 2. Take credits, atomically.
  // 3. Turn the codes on. If step 3 fails, finishCodesPaidWithCredits repairs it later.
  const batchId = crypto.randomUUID();
  const codes = await createPendingCodes(items, batchId);
  const ids = codes.map((c) => c.id);
  const paid = await spendCreditsForCodes(userId, ids);
  if (!paid) {
    const now = await creditBalance(userId);
    return { ok: false, reason: "not-enough-credits", balance: now, needed: items.length };
  }
  try {
    await activatePaidCodes(ids, userId);
  } catch (error) {
    // The credits are taken, so the codes are the customer's: never answer "nothing was made" here,
    // or they would pay for the list twice. One more try now, then the next page view finishes it.
    console.error("[bulk] activation failed, trying again", error);
    await activatePaidCodes(ids, userId).catch((again) => console.error("[bulk] activation still incomplete", again));
  }
  return { ok: true, batchId, created: ids.length };
}

/** Turns on any code that took a credit but was not activated (a request cut off midway). */
export async function finishCodesPaidWithCredits(userId: string): Promise<number> {
  const stuck = await codeIdsPaidWithCredits(userId, await unfinishedBatchCodeIds());
  if (stuck.length === 0) return 0;
  const done = await activatePaidCodes(stuck, userId);
  return done.length;
}
