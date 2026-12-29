"use server";

import { checkoutSource } from "@/modules/marketing/server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { isPackSku } from "@/modules/billing";
import { DEFAULT_LOCALE, isLocale } from "@/modules/i18n";
import { startPackCheckout } from "@/modules/billing/server";
import { requestOrigin } from "@/app/_lib/origin";
import { reviewAskFromForm } from "@/modules/reviews";
import { site } from "@/app/_lib/site";

/** Errors are codes; the button shows the text in the visitor's language (messages/packs). */
export type PackError = "bad-sku" | "consent" | "checkout-failed";

export interface PackState {
  error?: PackError;
}

export async function buyPack(_prev: PackState, form: FormData): Promise<PackState> {
  const sku = form.get("sku");
  if (!isPackSku(sku)) return { error: "bad-sku" };
  if (form.get("consent") !== "on") return { error: "consent" };
  const lang = String(form.get("lang") ?? "");
  let url: string;
  try {
    url = await startPackCheckout({
      sku,
      siteOrigin: await requestOrigin(),
      locale: isLocale(lang) ? lang : DEFAULT_LOCALE,
      user: await getCurrentUser(),
      consent: { termsVersion: site.termsVersion, acceptedAt: new Date().toISOString() },
      reviewAsk: reviewAskFromForm(form),
      source: await checkoutSource(),
    });
  } catch (error) {
    console.error("[packs] checkout failed", error);
    return { error: "checkout-failed" };
  }
  redirect(url);
}
