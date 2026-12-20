"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { startPermanentCodeCheckout } from "@/modules/billing/server";
import { createCodesFromCredits } from "@/modules/bulk/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName, type DestinationIssue } from "@/modules/codes";
import { DEFAULT_LOCALE, href, isLocale } from "@/modules/i18n";
import { screenDestination } from "@/modules/safety/server";
import safetyMessages from "@/messages/safety";
import { styleFromForm } from "@/app/_lib/style-form";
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

  const screen = await screenDestination(normalizeHttpUrl(rawDestination), "create");
  if (!screen.allowed) return { error: safetyMessages.en.unsafeLink, destination: rawDestination, name: rawName };

  let url: string;
  try {
    url = await startPermanentCodeCheckout({
      destination: normalizeHttpUrl(rawDestination),
      name: normalizeName(rawName),
      style: styleFromForm(form.get("style")),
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

/** Errors are codes; the form shows the text in the visitor's language (messages/packs). */
export type CreditError = "signed-out" | "no-credits" | "unsafe" | "failed";

export interface CreditState {
  error?: CreditError;
  /** The link is not a web address; the form explains which problem. */
  issue?: DestinationIssue;
  destination?: string;
  name?: string;
}

/** A signed-in buyer with pack credits makes the code without paying again. */
export async function createWithCredit(_prev: CreditState, form: FormData): Promise<CreditState> {
  const rawDestination = String(form.get("destination") ?? "");
  const rawName = String(form.get("name") ?? "");
  const lang = String(form.get("lang") ?? "");
  const keep = { destination: rawDestination, name: rawName };
  const issue = getDestinationIssue(rawDestination);
  if (issue) return { issue, ...keep };

  const user = await getCurrentUser();
  if (!user) return { error: "signed-out", ...keep };

  const destination = normalizeHttpUrl(rawDestination);
  const screen = await screenDestination(destination, "create");
  if (!screen.allowed) return { error: "unsafe", ...keep };

  let result;
  try {
    result = await createCodesFromCredits(user.id, [
      { destination, name: normalizeName(rawName), style: styleFromForm(form.get("style")) },
    ]);
  } catch (error) {
    console.error("[create] credit code failed", error);
    return { error: "failed", ...keep };
  }
  if (!result.ok) return { error: "no-credits", ...keep };
  redirect(href(isLocale(lang) ? lang : DEFAULT_LOCALE, "/dashboard"));
}
