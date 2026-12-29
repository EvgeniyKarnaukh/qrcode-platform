import "server-only";
import type { PageContent } from "@/modules/pages";
import { insertPendingPage } from "@/modules/pages/server";
import {
  applyFunding,
  codeIdsPaidWithCredits,
  creditBalance,
  spendCreditsForCodes,
  stoppedFunding,
  type StoppedFunding,
} from "@/modules/billing/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import { activatePaidCodes, createPendingCodes, unfinishedBatchCodeIds } from "@/modules/codes/server";
import type { ContentType } from "@/modules/redirect";
import { unsafeDestinations } from "@/modules/safety/server";
import { previewList, validateList, type CheckResult, type ListError } from "./validate-list.ts";
export type { RowProblem, CheckResult } from "./validate-list.ts";

export type BulkCreateResult = { ok: true; batchId: string; created: number } | ListError;
const validation = {
  issue: getDestinationIssue, url: normalizeHttpUrl, name: normalizeName,
  unsafe: (destinations: string[]) => unsafeDestinations(destinations, "bulk"),
};

/** Read-only preview: the final create operation validates all rows again. */
export async function checkCodeList(accountId: string, text: string): Promise<CheckResult> {
  // Same Google lookup and budget as the saving gate, without its link_checks insert.
  const { lookupLinks } = await import("@/modules/safety/server");
  return previewList(text, {
    ...validation,
    unsafe: async destinations => {
      const verdicts = await lookupLinks([...new Set(destinations)], { concurrency: 25, budgetMs: 20_000 });
      return new Set([...verdicts].filter(([, verdict]) => verdict.verdict === "unsafe").map(([url]) => url));
    },
  }, () => creditBalance(accountId));
}

/** Makes permanent codes from credits; all rows are checked before reserving codes or spending. */
export async function createCodesFromList(userId: string, text: string): Promise<BulkCreateResult> {
  const checked = await validateList(text, validation);
  if (!checked.ok) return checked;
  return createCodesFromCredits(userId, checked.items);
}

/** Same as createCodesFromList for rows that are already checked. */
export async function createCodesFromCredits(
  userId: string,
  items: { destination: string; name: string | null; style?: object | null; contentType?: ContentType; page?: PageContent }[],
): Promise<BulkCreateResult> {
  const balance = await creditBalance(userId);
  if (balance < items.length) return { ok: false, reason: "not-enough-credits", balance, needed: items.length };

  // 1. Reserve slugs (pending codes never resolve). 2. Take credits, atomically.
  // 3. Turn the codes on. If step 3 fails, finishCodesPaidWithCredits repairs it later.
  const batchId = crypto.randomUUID();
  const codes = await createPendingCodes(items, batchId);
  for (const [i,item] of items.entries()) if (item.page) await insertPendingPage(codes[i].id,item.page);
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
  // The purchase behind the credits may have been refunded while the codes were still pending.
  // A failed check must not answer "nothing was made" either.
  const stopped = await applyFunding(ids).catch((error) => {
    console.error("[bulk] payment check of new codes failed", error);
    return new Map<string, StoppedFunding>();
  });
  if (stopped.size === ids.length) {
    return { ok: false, reason: "not-enough-credits", balance: await creditBalance(userId), needed: items.length };
  }
  return { ok: true, batchId, created: ids.length - stopped.size };
}

/**
 * Turns on any code that took a credit but was not activated (a request cut off midway), unless its
 * purchase was refunded or is disputed. If we win the dispute, the next call turns the code on.
 */
export async function finishCodesPaidWithCredits(userId: string): Promise<number> {
  const stuck = await codeIdsPaidWithCredits(userId, await unfinishedBatchCodeIds());
  const stopped = await stoppedFunding(stuck);
  const funded = stuck.filter((id) => !stopped.has(id));
  if (funded.length === 0) return 0;
  const done = (await activatePaidCodes(funded, userId)).map((code) => code.id);
  return done.length - (await applyFunding(done)).size;
}
