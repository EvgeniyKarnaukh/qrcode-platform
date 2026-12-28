/**
 * What each plan may do. The single place that knows plans: other modules ask
 * `can(entitlements, "brand_kit")` or `limitOf(entitlements, "teamSeats")` and never
 * look at a plan name themselves (modules/README.md rule 4).
 *
 * Nothing here decides whether a code redirects. A paid code works on every plan,
 * including "free" after a subscription ends (ADR 0003).
 */
export const PLAN_IDS = ["free", "business", "agency"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const FEATURES = [
  "brand_kit", // saved logos, colours and styles
  "advanced_stats", // longer history, comparisons, per-code breakdowns beyond the free view
  "full_export", // export of every field and scan history
  "team", // invite team members
  "client_workspaces", // separate workspace per client (agencies)
  "client_reports", // client-ready scan reports
  "api", // public API v1
  "custom_domain", // codes on the customer's own domain
  "white_label", // no Lifetime QR Code branding on hosted pages and reports
  "page_form",
  "page_booking",
  "connections",
  "priority_support", // replies from a person, first in line
] as const;
export type Feature = (typeof FEATURES)[number];

/** Numbers per plan. 0 means "not included". */
export interface PlanLimits {
  /** New permanent codes added to the account every paid month (yearly: 12 months at once). */
  includedCodesPerMonth: number;
  /** People who can use the account, the owner included. */
  teamSeats: number;
  /** Client workspaces an agency may run. */
  clientWorkspaces: number;
  /** Public API requests per day. */
  apiRequestsPerDay: number;
  /** Saved brand kits (logo + colours + style). */
  brandKits: number;
  /** Own domains for short links (ADR 0015). */
  customDomains: number;
}
export type LimitKey = keyof PlanLimits;
export const LIMIT_KEYS: readonly LimitKey[] = [
  "includedCodesPerMonth",
  "teamSeats",
  "clientWorkspaces",
  "apiRequestsPerDay",
  "brandKits",
  "customDomains",
];

export interface PlanDefinition {
  id: PlanId;
  features: readonly Feature[];
  limits: PlanLimits;
}

/**
 * Defaults. The founder can change any limit without a deploy through the
 * public.plan_limits table; see supabase/migrations/20261220150000_entitlements_plan_limits.sql.
 * includedCodesPerMonth: founder's decision 2026-12-20 (Е13): Business 2, Agency 10 per month.
 */
export const DEFAULT_PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    features: [],
    limits: { includedCodesPerMonth: 0, teamSeats: 1, clientWorkspaces: 0, apiRequestsPerDay: 0, brandKits: 0, customDomains: 0 },
  },
  business: {
    id: "business",
    features: ["brand_kit", "advanced_stats", "full_export", "team", "custom_domain", "priority_support", "page_form", "page_booking", "connections"],
    limits: { includedCodesPerMonth: 2, teamSeats: 3, clientWorkspaces: 0, apiRequestsPerDay: 0, brandKits: 3, customDomains: 1 },
  },
  agency: {
    id: "agency",
    features: [...FEATURES],
    limits: { includedCodesPerMonth: 10, teamSeats: 10, clientWorkspaces: 25, apiRequestsPerDay: 10_000, brandKits: 50, customDomains: 25 },
  },
};

export const isPlanId = (value: unknown): value is PlanId =>
  typeof value === "string" && (PLAN_IDS as readonly string[]).includes(value);

const MAX_LIMIT = 10_000_000;

/**
 * Applies rows of public.plan_limits on top of the defaults. A bad row or value is
 * skipped (never throws), so a typo in the table cannot take tools away from anyone.
 */
export function applyLimitOverrides(
  defaults: Record<PlanId, PlanDefinition>,
  rows: readonly { plan: unknown; limits: unknown }[],
): Record<PlanId, PlanDefinition> {
  const out = Object.fromEntries(
    PLAN_IDS.map((id) => [id, { ...defaults[id], limits: { ...defaults[id].limits } }]),
  ) as Record<PlanId, PlanDefinition>;
  for (const row of rows) {
    if (!isPlanId(row.plan) || typeof row.limits !== "object" || row.limits === null || Array.isArray(row.limits)) continue;
    for (const [key, value] of Object.entries(row.limits as Record<string, unknown>)) {
      if (!(LIMIT_KEYS as readonly string[]).includes(key)) continue;
      if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > MAX_LIMIT) continue;
      out[row.plan].limits[key as LimitKey] = value;
    }
  }
  return out;
}

/** The facts about a subscription that decide the plan. Billing supplies them. */
export interface SubscriptionFacts {
  plan: string;
  /** Stripe status. */
  status: string;
}

/**
 * Statuses that keep the tools on. past_due keeps them while Stripe retries the card
 * (no surprise lock-out over a bank glitch); Stripe then moves the subscription to
 * canceled or unpaid and the account goes back to free. Codes keep working either way.
 */
const TOOLS_ON = new Set(["active", "trialing", "past_due"]);

export function planFor(subscription: SubscriptionFacts | null | undefined): PlanId {
  if (!subscription || !TOOLS_ON.has(subscription.status)) return "free";
  return subscription.plan === "business" || subscription.plan === "agency" ? subscription.plan : "free";
}

export interface Entitlements {
  plan: PlanId;
  features: ReadonlySet<Feature>;
  limits: Readonly<PlanLimits>;
}

export function entitlementsFor(plan: PlanId, plans: Record<PlanId, PlanDefinition> = DEFAULT_PLANS): Entitlements {
  const definition = plans[plan];
  return { plan, features: new Set(definition.features), limits: { ...definition.limits } };
}

export const can = (entitlements: Entitlements, feature: Feature) => entitlements.features.has(feature);

export const limitOf = (entitlements: Entitlements, key: LimitKey) => entitlements.limits[key];

/** True while `used` is below the plan's limit, so one more is allowed. */
export const hasRoomFor = (entitlements: Entitlements, key: LimitKey, used: number) => used < entitlements.limits[key];
