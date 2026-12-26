import "server-only";
import { cache } from "react";
import { currentSubscriptionFor } from "@/modules/billing/server";
import { serviceSupabase } from "@/modules/core/server";
import {
  applyLimitOverrides,
  DEFAULT_PLANS,
  entitlementsFor,
  planFor,
  type Entitlements,
  type PlanDefinition,
  type PlanId,
} from "../domain/plans.ts";

/**
 * Plans with the founder's overrides from public.plan_limits. If the table cannot be
 * read, the defaults apply and ops are told in the log: tools never vanish over a hiccup.
 */
export const getPlans = cache(async (): Promise<Record<PlanId, PlanDefinition>> => {
  const { data, error } = await serviceSupabase().from("plan_limits").select("plan, limits");
  if (error) {
    console.error("[entitlements] plan_limits read failed, using defaults", error.message);
    return DEFAULT_PLANS;
  }
  return applyLimitOverrides(DEFAULT_PLANS, data ?? []);
});

/** What this user may do now. Signed-out visitors and code buyers without a subscription get "free". */
export const getEntitlements = cache(async (userId: string | null | undefined): Promise<Entitlements> => {
  const [plans, subscription] = await Promise.all([getPlans(), userId ? currentSubscriptionFor(userId) : null]);
  if (!userId) return entitlementsFor("free", plans);
  return entitlementsFor(planFor(subscription), plans);
});

/** Codes one paid month of a plan adds. Billing calls this when an invoice is paid. */
export async function includedCodesPerMonth(plan: PlanId): Promise<number> {
  const plans = await getPlans();
  return plans[plan].limits.includedCodesPerMonth;
}
