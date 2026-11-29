"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { startPermanentCodeCheckout } from "@/modules/billing/server";
import { createCodesFromCredits } from "@/modules/bulk/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import { requestOrigin } from "../_lib/origin";
import { destinationMessage } from "../_lib/messages";

export interface CreateState {
  error?: string;
  destination?: string;
  name?: string;
}

export async function startCheckout(_prev: CreateState, form: FormData): Promise<CreateState> {
  const rawDestination = String(form.get("destination") ?? "");
  const rawName = String(form.get("name") ?? "");
  const issue = getDestinationIssue(rawDestination);
  if (issue) {
    return { error: destinationMessage(issue) || "Enter the link your code should open.", destination: rawDestination, name: rawName };
  }

  let url: string;
  try {
    url = await startPermanentCodeCheckout({
      destination: normalizeHttpUrl(rawDestination),
      name: normalizeName(rawName),
      siteOrigin: await requestOrigin(),
      user: await getCurrentUser(),
    });
  } catch (error) {
    console.error("[create] checkout failed", error);
    return {
      error: "We could not open the payment page. Please try again in a minute.",
      destination: rawDestination,
      name: rawName,
    };
  }
  redirect(url);
}

/** A signed-in buyer with pack credits makes the code without paying again. */
export async function createWithCredit(_prev: CreateState, form: FormData): Promise<CreateState> {
  const rawDestination = String(form.get("destination") ?? "");
  const rawName = String(form.get("name") ?? "");
  const keep = { destination: rawDestination, name: rawName };
  const issue = getDestinationIssue(rawDestination);
  if (issue) return { error: destinationMessage(issue) || "Enter the link your code should open.", ...keep };

  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again to use your credits.", ...keep };

  let result;
  try {
    result = await createCodesFromCredits(user.id, [
      { destination: normalizeHttpUrl(rawDestination), name: normalizeName(rawName) },
    ]);
  } catch (error) {
    console.error("[create] credit code failed", error);
    return { error: "We could not make the code. No credit was taken. Please try again.", ...keep };
  }
  if (!result.ok) return { error: "You have no credits left. Pay for this code or buy a pack.", ...keep };
  redirect("/dashboard");
}
