/**
 * Subscriptions Business and Agency. Prices live in Stripe and are found by lookup key
 * (ltqr_<plan>_<period>_eur), so a price change needs no deploy. Amounts here are for
 * display and checks only, incl. 23 % VAT: Business €29/month or €290/year,
 * Agency €99/month or €990/year.
 *
 * A subscription unlocks tools. It never decides whether a code redirects (ADR 0003).
 */
export const SUBSCRIPTION_PLANS = ["business", "agency"] as const;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[number];

export const BILLING_PERIODS = ["monthly", "yearly"] as const;
export type BillingPeriod = (typeof BILLING_PERIODS)[number];

export const SUBSCRIPTION_PRICES: Record<SubscriptionPlan, Record<BillingPeriod, { lookupKey: string; amount: number; currency: "eur" }>> = {
  business: {
    monthly: { lookupKey: "ltqr_business_monthly_eur", amount: 2900, currency: "eur" },
    yearly: { lookupKey: "ltqr_business_yearly_eur", amount: 29000, currency: "eur" },
  },
  agency: {
    monthly: { lookupKey: "ltqr_agency_monthly_eur", amount: 9900, currency: "eur" },
    yearly: { lookupKey: "ltqr_agency_yearly_eur", amount: 99000, currency: "eur" },
  },
};

export const isSubscriptionPlan = (value: unknown): value is SubscriptionPlan =>
  typeof value === "string" && (SUBSCRIPTION_PLANS as readonly string[]).includes(value);

export const isBillingPeriod = (value: unknown): value is BillingPeriod =>
  typeof value === "string" && (BILLING_PERIODS as readonly string[]).includes(value);

/** Which plan and period a Stripe price is, from its lookup key. Null for prices that are not ours. */
export function planFromLookupKey(lookupKey: string | null | undefined): { plan: SubscriptionPlan; period: BillingPeriod } | null {
  const match = /^ltqr_([a-z]+)_([a-z]+)_[a-z]{3}$/.exec(lookupKey ?? "");
  if (!match) return null;
  const [, plan, period] = match;
  return isSubscriptionPlan(plan) && isBillingPeriod(period) ? { plan, period } : null;
}

/** Months of included codes one paid invoice adds: a yearly invoice adds a whole year at once. */
export const monthsInPeriod = (period: BillingPeriod) => (period === "yearly" ? 12 : 1);

/**
 * Codes added by one paid invoice. The first invoice and each renewal add codes. A plan
 * change adds codes only when it starts a new billing period (for example monthly to
 * yearly, which charges a whole new year at once); a plain proration adds none, and the
 * new plan's codes come with the next renewal. A €0 invoice (100 % coupon) adds none.
 */
export function codesForInvoice(input: {
  billingReason: string | null | undefined;
  period: BillingPeriod;
  codesPerMonth: number;
  amountPaid: number;
  /** The plan change started a new billing period with this invoice. */
  startedNewPeriod?: boolean;
}): number {
  const counts =
    input.billingReason === "subscription_create" ||
    input.billingReason === "subscription_cycle" ||
    (input.billingReason === "subscription_update" && input.startedNewPeriod === true);
  if (!counts || !(input.amountPaid > 0)) return 0;
  const perMonth = Number.isInteger(input.codesPerMonth) && input.codesPerMonth > 0 ? input.codesPerMonth : 0;
  return perMonth * monthsInPeriod(input.period);
}

/** Stripe statuses in which a subscription still holds the customer's place (no second checkout). */
const OPEN_STATUSES = new Set(["active", "trialing", "past_due", "incomplete", "unpaid", "paused"]);
export const isOpenSubscriptionStatus = (status: string) => OPEN_STATUSES.has(status);

const RENEWING_STATUSES = new Set(["active", "trialing", "past_due"]);

/**
 * Whether to send the reminder before a renewal (codex rule 3) and its once-only key.
 * No reminder when nothing will be charged: the plan is set to end, it is not open, or the amount is 0.
 */
export function renewalReminder(input: {
  subscriptionId: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  amountDue: number;
  currency: string | null;
  /** Unix seconds of the planned charge. */
  chargeAt: number | null;
}): { key: string; chargeAt: string; amount: number; currency: string } | null {
  if (input.cancelAtPeriodEnd || !RENEWING_STATUSES.has(input.status)) return null;
  if (!(input.amountDue > 0) || !input.currency || !input.chargeAt) return null;
  return {
    key: `renewal-${input.subscriptionId}-${input.chargeAt}`,
    chargeAt: new Date(input.chargeAt * 1000).toISOString(),
    amount: input.amountDue,
    currency: input.currency,
  };
}
