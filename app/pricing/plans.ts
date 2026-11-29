import type { BillingPeriod, WaitlistPlan } from "@/modules/marketing";

/** Plan prices incl. 23 % VAT, from the business plan. Display only: checkout prices live in Stripe. */
export interface Pack {
  plan: Extract<WaitlistPlan, "pack_10" | "pack_50">;
  codes: number;
  price: number;
  note: string;
  featured?: boolean;
}

export const PACKS: Pack[] = [
  { plan: "pack_10", codes: 10, price: 199, note: "€19.90 per code, save 31%", featured: true },
  { plan: "pack_50", codes: 50, price: 690, note: "€13.80 per code, save 52%" },
];

export interface Subscription {
  plan: Extract<WaitlistPlan, "business" | "agency" | "partner">;
  name: string;
  audience: string;
  monthly: number;
  yearly: number | null;
  features: string[];
}

export const SUBSCRIPTIONS: Subscription[] = [
  {
    plan: "business",
    name: "Business",
    audience: "For one company with many codes",
    monthly: 29,
    yearly: 290,
    features: [
      "Permanent codes included every month",
      "Full scan statistics",
      "Your own domain on your codes",
      "Logo and brand colours saved",
      "Bulk create from a spreadsheet",
      "3 team members, support from a person",
    ],
  },
  {
    plan: "agency",
    name: "Agency",
    audience: "For studios managing client codes",
    monthly: 99,
    yearly: 990,
    features: [
      "Everything in Business",
      "Separate workspace per client",
      "White-label domain",
      "Client-ready scan reports",
      "10 team members",
      "API access",
    ],
  },
  {
    plan: "partner",
    name: "Partner",
    audience: "For print shops, sign makers and brands",
    monthly: 299,
    yearly: null,
    features: ["API for volume", "Codes under your brand", "Service level agreement", "Contract and invoicing"],
  },
];

export const PLAN_LABELS: Record<WaitlistPlan, string> = {
  pack_10: "Pack of 10 codes",
  pack_50: "Pack of 50 codes",
  business: "Business",
  agency: "Agency",
  partner: "Partner",
};

export const DEFAULT_PERIOD: BillingPeriod = "yearly";
