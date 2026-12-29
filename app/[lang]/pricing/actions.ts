"use server";

import { checkoutSource } from "@/modules/marketing/server";

import { parseWaitlistSignup, type WaitlistIssue, type WaitlistPlan } from "@/modules/marketing";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { isBillingPeriod, isSubscriptionPlan } from "@/modules/billing";
import { startSubscriptionCheckout } from "@/modules/billing/server";
import { href, LOCALES } from "@/modules/i18n";
import { requestOrigin } from "@/app/_lib/origin";
import { reviewAskFromForm } from "@/modules/reviews";
import { site } from "@/app/_lib/site";
import { joinWaitlist } from "@/modules/marketing/server";

/** Errors are codes; the form turns them into text in the visitor's language. */
export type WaitlistError = WaitlistIssue | "failed";

export interface WaitlistState {
  joined?: { email: string; plan: WaitlistPlan };
  error?: WaitlistError;
  email?: string;
  company?: string;
}

export async function joinWaitlistAction(_prev: WaitlistState, form: FormData): Promise<WaitlistState> {
  const email = String(form.get("email") ?? "");
  const company = String(form.get("company") ?? "");
  // Hidden field people never see: bots fill it, so pretend success and save nothing.
  if (String(form.get("website") ?? "") !== "") return { joined: { email: email.trim(), plan: "partner" } };

  const parsed = parseWaitlistSignup({
    email,
    plan: "partner",
    period: null,
    company,
  });
  if (!parsed.ok) return { error: parsed.issue, email, company };

  const saved = await joinWaitlist(parsed.value, "pricing");
  if (!saved.ok) {
    console.error("[waitlist] save failed", saved.error);
    return { error: "failed", email, company };
  }
  return { joined: { email: parsed.value.email, plan: parsed.value.plan } };
}

export type SubscriptionState = { error?: "plan" | "consent" | "checkout-failed" };
export type SubscriptionPaths = { successPath: string; cancelPath: string };

const SUCCESS_PATH = "/pricing/done";
const CANCEL_PATH = "/pricing?canceled=1";

export async function subscribeAction(paths: SubscriptionPaths, _prev: SubscriptionState, form: FormData): Promise<SubscriptionState> {
  const plan = form.get("plan");
  const period = form.get("period");
  if (!isSubscriptionPlan(plan) || !isBillingPeriod(period)) return { error: "plan" };
  if (form.get("consent") !== "on") return { error: "consent" };
  // Bound paths come from getHref() on the page; accept only the two known routes
  // in one registered language, never a visitor-supplied external return URL.
  const locale = LOCALES.find((l) => paths?.successPath === href(l, SUCCESS_PATH) && paths?.cancelPath === href(l, CANCEL_PATH));
  if (!locale) return { error: "plan" };
  let url: string;
  try {
    const result = await startSubscriptionCheckout({
      plan, period,
      siteOrigin: await requestOrigin(),
      user: await getCurrentUser(),
      consent: { termsVersion: site.termsVersion, acceptedAt: new Date().toISOString() },
      reviewAsk: reviewAskFromForm(form),
      source: await checkoutSource(),
      // The payment page, the way back and the renewal reminder are all in the page's language.
      locale,
      successPath: SUCCESS_PATH,
      cancelPath: CANCEL_PATH,
    });
    url = result.url;
  } catch (error) {
    console.error("[pricing] subscription checkout failed", error);
    return { error: "checkout-failed" };
  }
  redirect(url);
}
