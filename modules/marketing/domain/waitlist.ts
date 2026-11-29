/**
 * Waitlist for products that are not on sale yet (subscriptions, packs).
 * Pure rules only: what a valid sign-up is.
 */
export const WAITLIST_PLANS = ["business", "agency", "partner", "pack_10", "pack_50"] as const;
export type WaitlistPlan = (typeof WAITLIST_PLANS)[number];

export const BILLING_PERIODS = ["monthly", "yearly"] as const;
export type BillingPeriod = (typeof BILLING_PERIODS)[number];

export interface WaitlistSignup {
  email: string;
  plan: WaitlistPlan;
  period: BillingPeriod | null;
  company: string | null;
}

export type WaitlistIssue = "email" | "plan" | "company-too-long";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMAIL_MAX = 254;
export const COMPANY_MAX_LENGTH = 120;

const isPlan = (value: string): value is WaitlistPlan => (WAITLIST_PLANS as readonly string[]).includes(value);
const isPeriod = (value: string): value is BillingPeriod => (BILLING_PERIODS as readonly string[]).includes(value);

/** Turns raw form values into a sign-up, or names the first problem. */
export function parseWaitlistSignup(input: {
  email?: unknown;
  plan?: unknown;
  period?: unknown;
  company?: unknown;
}): { ok: true; value: WaitlistSignup } | { ok: false; issue: WaitlistIssue } {
  const email = String(input.email ?? "").trim().toLowerCase();
  if (email.length > EMAIL_MAX || !EMAIL.test(email)) return { ok: false, issue: "email" };

  const plan = String(input.plan ?? "").trim();
  if (!isPlan(plan)) return { ok: false, issue: "plan" };

  const rawPeriod = String(input.period ?? "").trim();
  // A period only means something for monthly plans.
  const period = plan === "business" || plan === "agency" ? (isPeriod(rawPeriod) ? rawPeriod : "yearly") : null;

  const company = String(input.company ?? "").replace(/\s+/g, " ").trim();
  if (company.length > COMPANY_MAX_LENGTH) return { ok: false, issue: "company-too-long" };

  return { ok: true, value: { email, plan, period, company: company || null } };
}
