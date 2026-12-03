"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { startPermanentCodeCheckout } from "@/modules/billing/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import { requestOrigin } from "@/app/_lib/origin";
import { site } from "@/app/_lib/site";
import { destinationMessage } from "@/app/_lib/messages";

export interface CreateState {
  error?: string;
  consentError?: string;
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
  if (form.get("consent") !== "on") {
    return {
      consentError: "Please tick the box to confirm. We can only deliver the code right away with your agreement.",
      destination: rawDestination,
      name: rawName,
    };
  }

  let url: string;
  try {
    url = await startPermanentCodeCheckout({
      destination: normalizeHttpUrl(rawDestination),
      name: normalizeName(rawName),
      siteOrigin: await requestOrigin(),
      user: await getCurrentUser(),
      consent: { termsVersion: site.termsVersion, acceptedAt: new Date().toISOString() },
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
