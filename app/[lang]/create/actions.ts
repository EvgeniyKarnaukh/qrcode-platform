"use server";

import { checkoutSource } from "@/modules/marketing/server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { startPermanentCodeCheckout } from "@/modules/billing/server";
import { createCodesFromCredits } from "@/modules/bulk/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName, type DestinationIssue } from "@/modules/codes";
import { DEFAULT_LOCALE, href, isLocale, type Locale } from "@/modules/i18n";
import { screenDestination } from "@/modules/safety/server";
import safetyMessages from "@/messages/safety";
import packsMessages from "@/messages/packs";
import { styleFromForm } from "@/app/_lib/style-form";
import { requestOrigin } from "@/app/_lib/origin";
import { reviewAskFromForm } from "@/modules/reviews";
import { site } from "@/app/_lib/site";
import { dynamicContentFromForm, type DynamicContent } from "@/app/_lib/dynamic-content";

/** Problems with non-link content; the form shows them with the generator's texts. */
export type ContentIssue = Extract<DynamicContent, { ok: false }>["issue"];

export interface CreateState {
  error?: string;
  consentError?: string;
  contentIssue?: ContentIssue;
  destination?: string;
  name?: string;
  /** Keeps the ticked box when another field needs a fix. */
  consent?: boolean;
}

/** Page language from the hidden "lang" field; server actions cannot read the [lang] segment. */
const formLocale = (form: FormData): Locale => {
  const value = String(form.get("lang") ?? "");
  return isLocale(value) ? value : DEFAULT_LOCALE;
};

export async function startCheckout(_prev: CreateState, form: FormData): Promise<CreateState> {
  const rawName = String(form.get("name") ?? "");
  const locale = formLocale(form);
  const [t, safety] = await Promise.all([packsMessages.load(locale), safetyMessages.load(locale)]);
  const content = await dynamicContentFromForm(form, "create");
  if (content.kind !== "website") return startContentCheckout(content, rawName, form);
  const rawDestination = String(form.get("destination") ?? "");
  const consent = form.get("consent") === "on";
  const keep = { destination: rawDestination, name: rawName, consent };
  const issue = getDestinationIssue(rawDestination);
  if (issue) return { error: t.bulk.form.destination[issue], ...keep };
  if (!consent) return { consentError: t.packs.errors.consent, ...keep };

  const screen = await screenDestination(normalizeHttpUrl(rawDestination), "create");
  if (!screen.allowed) return { error: safety.unsafeLink, ...keep };

  let url: string;
  try {
    url = await startPermanentCodeCheckout({
      destination: normalizeHttpUrl(rawDestination),
      name: normalizeName(rawName),
      style: styleFromForm(form.get("style")),
      siteOrigin: await requestOrigin(),
      locale,
      user: await getCurrentUser(),
      consent: { termsVersion: site.termsVersion, acceptedAt: new Date().toISOString() },
      reviewAsk: reviewAskFromForm(form),
      source: await checkoutSource(),
    });
  } catch (error) {
    console.error("[create] checkout failed", error);
    return { error: t.packs.errors["checkout-failed"], ...keep };
  }
  redirect(url);
}

/** Checkout for a paid non-link code (vCard, Wi-Fi, text…) that opens a hosted page (ADR 0012). */
async function startContentCheckout(content: Exclude<DynamicContent, { kind: "website" }>, rawName: string, form: FormData): Promise<CreateState> {
  const t = (await packsMessages.load(formLocale(form))).packs;
  const consent = form.get("consent") === "on";
  if (!content.ok) return { contentIssue: content.issue, name: rawName, consent };
  if (!consent) return { consentError: t.errors.consent, name: rawName };
  let url: string;
  try {
    url = await startPermanentCodeCheckout({
      destination: content.destination,
      contentType: content.contentType,
      ...(content.kind === "page" ? {page:content.page} : {}),
      name: normalizeName(rawName || (content.kind === "page" ? content.page.name : "")),
      style: styleFromForm(form.get("style")),
      siteOrigin: await requestOrigin(),
      locale: formLocale(form),
      user: await getCurrentUser(),
      consent: { termsVersion: site.termsVersion, acceptedAt: new Date().toISOString() },
      reviewAsk: reviewAskFromForm(form),
      source: await checkoutSource(),
    });
  } catch (error) {
    console.error("[create] checkout failed", error);
    return { error: t.errors["checkout-failed"], name: rawName, consent };
  }
  redirect(url);
}

/** Errors are codes; the form shows the text in the visitor's language (messages/packs). */
export type CreditError = "signed-out" | "no-credits" | "unsafe" | "failed";

export interface CreditState {
  error?: CreditError;
  /** The link is not a web address; the form explains which problem. */
  issue?: DestinationIssue;
  contentIssue?: ContentIssue;
  destination?: string;
  name?: string;
}

/** A signed-in buyer with pack credits makes the code without paying again. */
export async function createWithCredit(_prev: CreditState, form: FormData): Promise<CreditState> {
  const rawDestination = String(form.get("destination") ?? "");
  const rawName = String(form.get("name") ?? "");
  const lang = String(form.get("lang") ?? "");
  const keep = { destination: rawDestination, name: rawName };
  const content = await dynamicContentFromForm(form, "create");
  let item: { destination: string; contentType?: Extract<DynamicContent, { ok: true }>["contentType"]; page?: import("@/modules/pages").PageContent };
  if (content.kind === "website") {
    const issue = getDestinationIssue(rawDestination);
    if (issue) return { issue, ...keep };
    item = { destination: normalizeHttpUrl(rawDestination) };
  } else if (!content.ok) {
    return { contentIssue: content.issue, ...keep };
  } else {
    item = { destination: content.destination, contentType: content.contentType, ...(content.kind === "page" ? {page:content.page} : {}) };
  }

  const user = await getCurrentUser();
  if (!user) return { error: "signed-out", ...keep };

  if (content.kind === "website") {
    const screen = await screenDestination(item.destination, "create");
    if (!screen.allowed) return { error: "unsafe", ...keep };
  }

  let result;
  try {
    result = await createCodesFromCredits(user.id, [
      { ...item, name: normalizeName(rawName || item.page?.name || ""), style: styleFromForm(form.get("style")) },
    ]);
  } catch (error) {
    console.error("[create] credit code failed", error);
    return { error: "failed", ...keep };
  }
  if (!result.ok) return { error: "no-credits", ...keep };
  redirect(href(isLocale(lang) ? lang : DEFAULT_LOCALE, "/dashboard"));
}
