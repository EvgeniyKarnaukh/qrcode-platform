"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { createCodesFromList, type RowProblem } from "@/modules/bulk/server";
import { DEFAULT_LOCALE, href, isLocale } from "@/modules/i18n";

/** Errors are codes; the form shows the text in the visitor's language (messages/packs). */
export type BulkError =
  | "signed-out"
  | "not-allowed"
  | "file-too-big"
  | "failed"
  | "empty"
  | "too-many-rows"
  | "no-link-column"
  | "not-enough-credits"
  | "invalid-rows";

export interface BulkState {
  error?: BulkError;
  needed?: number;
  balance?: number;
  /** First rows that need a fix (at most 20), with the total in `problemCount`. */
  problems?: RowProblem[];
  problemCount?: number;
  text?: string;
}

/** Biggest CSV we read. 500 rows of long links fit easily. */
const MAX_FILE_BYTES = 1_000_000;

export async function createBulk(_prev: BulkState, form: FormData): Promise<BulkState> {
  const user = await getCurrentUser();
  if (!user) return { error: "signed-out" };
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.create")) return { error: "not-allowed" };

  const pasted = String(form.get("list") ?? "");
  const lang = String(form.get("lang") ?? "");
  const file = form.get("file");
  let text = pasted;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) return { error: "file-too-big", text: pasted };
    text = await file.text();
  }

  let result;
  try {
    result = await createCodesFromList(account.accountId, text);
  } catch (error) {
    console.error("[bulk] create failed", error);
    return { error: "failed", text: pasted };
  }

  if (result.ok) {
    // Back to this page in the visitor's language, where the result and the ZIP link are shown.
    const page = href(isLocale(lang) ? lang : DEFAULT_LOCALE, "/dashboard/bulk");
    redirect(`${page}?batch=${result.batchId}&made=${result.created}`);
  }

  switch (result.reason) {
    case "not-enough-credits":
      return { error: result.reason, needed: result.needed, balance: result.balance, text: pasted };
    case "invalid-rows":
      return {
        error: result.reason,
        problems: result.problems.slice(0, 20),
        problemCount: result.problems.length,
        text: pasted,
      };
    default:
      return { error: result.reason, text: pasted };
  }
}
