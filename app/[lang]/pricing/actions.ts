"use server";

import { parseWaitlistSignup, type WaitlistIssue, type WaitlistPlan } from "@/modules/marketing";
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
  if (String(form.get("website") ?? "") !== "") return { joined: { email: email.trim(), plan: "business" } };

  const parsed = parseWaitlistSignup({
    email,
    plan: form.get("plan"),
    period: form.get("period"),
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
