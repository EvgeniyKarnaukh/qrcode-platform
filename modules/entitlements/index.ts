/** entitlements: which plan a user is on and what it allows. Server code lives in ./server.ts. */
export type { Entitlements, Feature, LimitKey, PlanDefinition, PlanId, PlanLimits, SubscriptionFacts } from "./domain/plans.ts";
export {
  applyLimitOverrides,
  can,
  DEFAULT_PLANS,
  entitlementsFor,
  FEATURES,
  hasRoomFor,
  isPlanId,
  LIMIT_KEYS,
  limitOf,
  PLAN_IDS,
  planFor,
} from "./domain/plans.ts";
