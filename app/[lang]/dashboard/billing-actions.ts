"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { openBillingPortal } from "@/modules/billing/server";
import { href, LOCALES } from "@/modules/i18n";
import { requestOrigin } from "@/app/_lib/origin";

export type PortalState = { error?: "sign-in" | "failed" };

export async function manageSubscription(returnPath: string): Promise<PortalState> {
  if (!LOCALES.some((locale) => ["/dashboard", "/dashboard/plan"].some((path) => returnPath === href(locale, path)))) return { error: "failed" };
  let url: string | null;
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "sign-in" };
    // Never use an account or Stripe customer id supplied by a browser or a shared workspace.
    url = await openBillingPortal(user.id, `${await requestOrigin()}${returnPath}`);
  } catch (error) {
    console.error("[dashboard] billing portal failed", error);
    return { error: "failed" };
  }
  if (!url) return { error: "failed" };
  redirect(url);
}
