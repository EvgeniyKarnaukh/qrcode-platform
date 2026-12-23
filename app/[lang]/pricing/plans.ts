import { SUBSCRIPTION_PLANS, SUBSCRIPTION_PRICES, type BillingPeriod, type SubscriptionPlan } from "@/modules/billing";
import { DEFAULT_PLANS } from "@/modules/entitlements";
import { format, formatNumber, plural, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";

export const PACKS = [
  { plan: "pack_10", codes: 10, price: 199, noteKey: "pack10Note", featured: true },
  { plan: "pack_50", codes: 50, price: 690, noteKey: "pack50Note", featured: false },
] as const;

/** Public display uses the shared plan definitions and Stripe lookup-price amounts. */
export const SUBSCRIPTIONS = SUBSCRIPTION_PLANS.map((plan) => ({
  plan,
  monthly: SUBSCRIPTION_PRICES[plan].monthly.amount,
  yearly: SUBSCRIPTION_PRICES[plan].yearly.amount,
}));

export const PARTNER_MONTHLY = 29900;
export const DEFAULT_PERIOD: BillingPeriod = "yearly";

export interface PlanFeature {
  text: string;
  coming?: boolean;
}

/** Plan entitlements, not marketing numbers. Incomplete UIs, and custom domains
 *  while their switch is off (ADR 0015), are explicitly marked as upcoming; do not sell them as available today. */
export function planFeatures(plan: SubscriptionPlan, locale: Locale, t: PricingMessages["subs"], live: { customDomain: boolean } = { customDomain: false }): PlanFeature[] {
  const { limits, features } = DEFAULT_PLANS[plan];
  const f = t.features;
  const rows: PlanFeature[] = [];
  if (limits.includedCodesPerMonth > 0) rows.push({ text: plural(locale, limits.includedCodesPerMonth, f.included) });
  rows.push({ text: f.bulk });
  const in2027 = (text: string) => rows.push({ text: format(f.coming2027, { feature: text }), coming: true });
  if (features.includes("api") && limits.apiRequestsPerDay > 0) {
    rows.push({ text: format(f.api, { count: formatNumber(locale, limits.apiRequestsPerDay) }) });
  }
  if (features.includes("team") && limits.teamSeats > 0) rows.push({ text: format(f.teamSeats, { count: formatNumber(locale, limits.teamSeats) }) });
  if (features.includes("client_workspaces") && limits.clientWorkspaces > 0) rows.push({ text: format(f.clients, { count: formatNumber(locale, limits.clientWorkspaces) }) });
  if (features.includes("brand_kit") && limits.brandKits > 0) rows.push({ text: format(f.brandKits, { count: formatNumber(locale, limits.brandKits) }) });
  if (features.includes("advanced_stats")) rows.push({ text: f.stats });
  if (features.includes("full_export")) rows.push({ text: f.fullExport });
  if (features.includes("client_reports")) rows.push({ text: f.clientReports });
  if (features.includes("custom_domain")) {
    if (live.customDomain) rows.push({ text: f.customDomain });
    else in2027(f.customDomain);
  }
  if (features.includes("white_label")) in2027(f.whiteLabel);
  return rows;
}

/** Label renewal only when Stripe is still renewing; avoid promising a charge after cancellation. */
export function subscriptionDateKey(status: string, cancelAtPeriodEnd: boolean): "renews" | "ends" | "periodEnd" {
  if (status === "active" || status === "trialing" || status === "past_due") {
    return cancelAtPeriodEnd ? "ends" : "renews";
  }
  return "periodEnd";
}

export function subscriptionStatusLabel(status: string, t: PricingMessages["subscription"]["statuses"]): string {
  return Object.hasOwn(t, status) ? t[status as keyof typeof t] : t.unknown;
}
