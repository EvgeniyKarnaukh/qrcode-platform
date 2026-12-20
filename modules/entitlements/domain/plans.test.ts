import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyLimitOverrides,
  can,
  DEFAULT_PLANS,
  entitlementsFor,
  FEATURES,
  hasRoomFor,
  limitOf,
  planFor,
} from "./plans.ts";

test("no subscription means the free plan", () => {
  assert.equal(planFor(null), "free");
  assert.equal(planFor(undefined), "free");
});

test("active, trialing and past_due keep the tools on", () => {
  for (const status of ["active", "trialing", "past_due"]) {
    assert.equal(planFor({ plan: "business", status }), "business");
    assert.equal(planFor({ plan: "agency", status }), "agency");
  }
});

test("a cancelled, unpaid or unfinished subscription switches tools off", () => {
  for (const status of ["canceled", "unpaid", "incomplete", "incomplete_expired", "paused"]) {
    assert.equal(planFor({ plan: "agency", status }), "free");
  }
});

test("an unknown plan name never grants anything", () => {
  assert.equal(planFor({ plan: "partner", status: "active" }), "free");
  assert.equal(planFor({ plan: "pro", status: "active" }), "free");
});

test("free has no paid tools and one seat", () => {
  const free = entitlementsFor("free");
  for (const feature of FEATURES) assert.equal(can(free, feature), false);
  assert.equal(limitOf(free, "teamSeats"), 1);
  assert.equal(limitOf(free, "includedCodesPerMonth"), 0);
});

test("Business matches /pricing: brand kit, full stats, own domain, 3 team members", () => {
  const business = entitlementsFor("business");
  for (const feature of ["brand_kit", "advanced_stats", "custom_domain", "team"] as const) assert.ok(can(business, feature));
  assert.equal(limitOf(business, "teamSeats"), 3);
  assert.equal(can(business, "api"), false);
  assert.equal(can(business, "client_workspaces"), false);
});

test("Agency has everything in Business plus clients, white label, API and 10 seats", () => {
  const agency = entitlementsFor("agency");
  for (const feature of DEFAULT_PLANS.business.features) assert.ok(can(agency, feature));
  for (const feature of ["client_workspaces", "client_reports", "white_label", "api"] as const) assert.ok(can(agency, feature));
  assert.equal(limitOf(agency, "teamSeats"), 10);
  assert.ok(limitOf(agency, "apiRequestsPerDay") > 0);
});

test("each plan's limits are at least those of the plan below", () => {
  const order = ["free", "business", "agency"] as const;
  for (let i = 1; i < order.length; i++) {
    for (const [key, value] of Object.entries(DEFAULT_PLANS[order[i]].limits)) {
      assert.ok(value >= DEFAULT_PLANS[order[i - 1]].limits[key as keyof typeof DEFAULT_PLANS.free.limits], `${order[i]}.${key}`);
    }
  }
});

test("included codes never make a code cheaper than in a pack of 10 (€19.90)", () => {
  // Business €29/month, Agency €99/month: price per included code, in cents.
  assert.ok(2900 / DEFAULT_PLANS.business.limits.includedCodesPerMonth >= 1990);
  assert.ok(9900 / DEFAULT_PLANS.agency.limits.includedCodesPerMonth >= 1980);
});

test("the founder's overrides from plan_limits apply key by key", () => {
  const plans = applyLimitOverrides(DEFAULT_PLANS, [{ plan: "business", limits: { includedCodesPerMonth: 2, teamSeats: 5 } }]);
  assert.equal(plans.business.limits.includedCodesPerMonth, 2);
  assert.equal(plans.business.limits.teamSeats, 5);
  assert.equal(plans.business.limits.brandKits, DEFAULT_PLANS.business.limits.brandKits);
  assert.equal(plans.agency.limits.includedCodesPerMonth, DEFAULT_PLANS.agency.limits.includedCodesPerMonth);
});

test("a typo in plan_limits is ignored, never throws, never changes defaults", () => {
  const plans = applyLimitOverrides(DEFAULT_PLANS, [
    { plan: "busines", limits: { teamSeats: 0 } },
    { plan: "business", limits: { teamSeats: -1, brandKits: "5", includedCodesPerMonth: 1.5, unknown: 3 } },
    { plan: "agency", limits: null },
    { plan: "agency", limits: [1, 2] },
  ]);
  assert.deepEqual(plans, DEFAULT_PLANS);
  assert.notEqual(plans.business, DEFAULT_PLANS.business); // a copy, defaults are never mutated
});

test("hasRoomFor allows up to the limit and not beyond", () => {
  const business = entitlementsFor("business");
  assert.ok(hasRoomFor(business, "teamSeats", 2));
  assert.ok(!hasRoomFor(business, "teamSeats", 3));
  assert.ok(!hasRoomFor(entitlementsFor("free"), "clientWorkspaces", 0));
});
