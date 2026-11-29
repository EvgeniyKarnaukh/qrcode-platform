"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { createCodesFromList } from "@/modules/bulk/server";
import { destinationMessage } from "../../_lib/messages";

export interface BulkState {
  error?: string;
  problems?: string[];
  text?: string;
}

/** Biggest CSV we read. 500 rows of long links fit easily. */
const MAX_FILE_BYTES = 1_000_000;

export async function createBulk(_prev: BulkState, form: FormData): Promise<BulkState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };

  const pasted = String(form.get("list") ?? "");
  const file = form.get("file");
  let text = pasted;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) return { error: "This file is too big. Upload at most 500 rows.", text: pasted };
    text = await file.text();
  }

  let result;
  try {
    result = await createCodesFromList(user.id, text);
  } catch (error) {
    console.error("[bulk] create failed", error);
    return { error: "We could not make the codes. No credits were taken. Please try again.", text: pasted };
  }

  if (result.ok) redirect(`/dashboard/bulk?batch=${result.batchId}&made=${result.created}`);

  switch (result.reason) {
    case "empty":
      return { error: "Add at least one link, one per line, or upload a CSV file.", text: pasted };
    case "too-many-rows":
      return { error: "That is more than 500 codes. Split the list and make them in parts.", text: pasted };
    case "no-link-column":
      return { error: "We could not find a link column. Name it url or link, or put one link per line.", text: pasted };
    case "not-enough-credits":
      return {
        error: `This list needs ${result.needed} credits and you have ${result.balance}. Buy a pack or shorten the list.`,
        text: pasted,
      };
    case "invalid-rows":
      return {
        error: `${result.problems.length} ${result.problems.length === 1 ? "row needs" : "rows need"} a fix. No code was made yet.`,
        problems: result.problems
          .slice(0, 20)
          .map((p) => `Line ${p.line}: ${p.value ? `"${p.value.slice(0, 80)}". ` : ""}${destinationMessage(p.issue)}`),
        text: pasted,
      };
  }
}
