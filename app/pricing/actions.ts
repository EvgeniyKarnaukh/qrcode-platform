"use server";

import { parseWaitlistSignup, type WaitlistIssue, type WaitlistPlan } from "@/modules/marketing";
import { joinWaitlist } from "@/modules/marketing/server";

export interface WaitlistState {
  joined?: { email: string; plan: WaitlistPlan };
  error?: string;
  email?: string;
  company?: string;
}

const MESSAGES: Record<WaitlistIssue, string> = {
  email: "Check the email address, like anna@yourcafe.com",
  plan: "Choose the plan you are interested in.",
  "company-too-long": "Use a shorter company name, up to 120 characters.",
};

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
  if (!parsed.ok) return { error: MESSAGES[parsed.issue], email, company };

  const saved = await joinWaitlist(parsed.value, "pricing");
  if (!saved.ok) {
    console.error("[waitlist] save failed", saved.error);
    return { error: "We could not save this right now. Please try again in a minute.", email, company };
  }
  return { joined: { email: parsed.value.email, plan: parsed.value.plan } };
}
