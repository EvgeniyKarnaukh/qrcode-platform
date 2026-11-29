import type { BillingPeriod, WaitlistPlan } from "@/modules/marketing";

/** Plan prices incl. 23 % VAT, from the business plan. Display only: checkout prices live in Stripe. Texts live in messages/pricing. */
export interface Pack {
  plan: Extract<WaitlistPlan, "pack_10" | "pack_50">;
  codes: number;
  price: number;
  noteKey: "pack10Note" | "pack50Note";
  featured?: boolean;
}

export const PACKS: Pack[] = [
  { plan: "pack_10", codes: 10, price: 199, noteKey: "pack10Note", featured: true },
  { plan: "pack_50", codes: 50, price: 690, noteKey: "pack50Note" },
];

export type SubscriptionPlan = Extract<WaitlistPlan, "business" | "agency" | "partner">;

export const SUBSCRIPTIONS: { plan: SubscriptionPlan; monthly: number; yearly: number | null }[] = [
  { plan: "business", monthly: 29, yearly: 290 },
  { plan: "agency", monthly: 99, yearly: 990 },
  { plan: "partner", monthly: 299, yearly: null },
];

export const WAITLIST_PLAN_ORDER: WaitlistPlan[] = ["pack_10", "pack_50", "business", "agency", "partner"];

export const DEFAULT_PERIOD: BillingPeriod = "yearly";
