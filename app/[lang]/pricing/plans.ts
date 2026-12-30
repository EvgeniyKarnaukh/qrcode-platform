import { SKUS, SUBSCRIPTION_PLANS, SUBSCRIPTION_PRICES, type BillingPeriod, type SubscriptionPlan } from "@/modules/billing";
import { DEFAULT_PLANS } from "@/modules/entitlements";
import { format, formatNumber, plural, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";

export const PACKS = [
  { plan: "pack_10", codes: SKUS.pack_10.codes, amount: SKUS.pack_10.amount, noteKey: "pack10Note" },
  { plan: "pack_50", codes: SKUS.pack_50.codes, amount: SKUS.pack_50.amount, noteKey: "pack50Note" },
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
  key: keyof PricingMessages["subs"]["features"];
  text: string;
  coming?: boolean;
}

/** Plan entitlements, not marketing numbers. Incomplete UIs, and custom domains
 *  while their switch is off (ADR 0015), are explicitly marked as upcoming; do not sell them as available today. */
export function planFeatures(plan: SubscriptionPlan, locale: Locale, t: PricingMessages["subs"], live: { customDomain: boolean; pageForm?: boolean; pageBooking?: boolean; connections?: boolean } = { customDomain: false }): PlanFeature[] {
  const { limits, features } = DEFAULT_PLANS[plan];
  const f = t.features;
  const rows: PlanFeature[] = [];
  if (limits.includedCodesPerMonth > 0) rows.push({ key: "included", text: plural(locale, limits.includedCodesPerMonth, f.included) });
  rows.push({ key: "bulk", text: f.bulk });
  const in2027 = (key: "customDomain") => rows.push({ key, text: format(f.coming2027, { feature: f[key] }), coming: true });
  if (features.includes("api") && limits.apiRequestsPerDay > 0) {
    rows.push({ key: "api", text: format(f.api, { count: formatNumber(locale, limits.apiRequestsPerDay) }) });
  }
  if (features.includes("team") && limits.teamSeats > 0) rows.push({ key: "teamSeats", text: format(f.teamSeats, { count: formatNumber(locale, limits.teamSeats) }) });
  if (features.includes("client_workspaces") && limits.clientWorkspaces > 0) rows.push({ key: "clients", text: format(f.clients, { count: formatNumber(locale, limits.clientWorkspaces) }) });
  if (features.includes("brand_kit") && limits.brandKits > 0) rows.push({ key: "brandKits", text: format(f.brandKits, { count: formatNumber(locale, limits.brandKits) }) });
  if (features.includes("advanced_stats")) rows.push({ key: "stats", text: f.stats });
  if (features.includes("full_export")) rows.push({ key: "fullExport", text: f.fullExport });
  if (features.includes("client_reports")) rows.push({ key: "clientReports", text: f.clientReports });
  if (features.includes("custom_domain")) {
    if (live.customDomain) rows.push({ key: "customDomain", text: f.customDomain });
    else in2027("customDomain");
  }
  if (features.includes("page_form") && live.pageForm) rows.push({ key: "page_form", text: f.page_form });
  if (features.includes("page_booking") && live.pageBooking) rows.push({ key: "page_booking", text: f.page_booking });
  if (features.includes("connections") && live.connections && live.pageForm) rows.push({ key: "connections", text: f.connections });
  if (features.includes("white_label")) rows.push({ key: "noBranding", text: f.noBranding });
  return rows;
}

/** Keep prominent rows keyed by entitlement, not their translation or position. */
export function prominentFeatureKeys(plan: SubscriptionPlan, features: readonly PlanFeature[]): PlanFeature["key"][] {
  const domainLive = features.some(row => row.key === "customDomain" && !row.coming);
  return ["included", plan === "agency" ? "clients" : domainLive ? "customDomain" : "bulk", "teamSeats"];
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
