import { test } from "node:test";
import assert from "node:assert/strict";
import {
  codesForInvoice,
  isOpenSubscriptionStatus,
  monthsInPeriod,
  planFromLookupKey,
  renewalReminder,
  SUBSCRIPTION_PLANS,
  SUBSCRIPTION_PRICES,
} from "./subscriptions.ts";

test("subscription prices match the business plan (incl. VAT)", () => {
  assert.equal(SUBSCRIPTION_PRICES.business.monthly.amount, 2900);
  assert.equal(SUBSCRIPTION_PRICES.business.yearly.amount, 29000);
  assert.equal(SUBSCRIPTION_PRICES.agency.monthly.amount, 9900);
  assert.equal(SUBSCRIPTION_PRICES.agency.yearly.amount, 99000);
});

test("every price's lookup key reads back as its own plan and period", () => {
  for (const plan of SUBSCRIPTION_PLANS) {
    for (const period of ["monthly", "yearly"] as const) {
      assert.deepEqual(planFromLookupKey(SUBSCRIPTION_PRICES[plan][period].lookupKey), { plan, period });
    }
  }
});

test("prices that are not ours are ignored", () => {
  assert.equal(planFromLookupKey("ltqr_permanent_single_eur"), null);
  assert.equal(planFromLookupKey("ltqr_pack_10_eur"), null);
  assert.equal(planFromLookupKey("pro_monthly"), null); // old site's plan
  assert.equal(planFromLookupKey(null), null);
  assert.equal(planFromLookupKey("ltqr_business_weekly_eur"), null);
});

test("a yearly invoice adds twelve months of included codes at once", () => {
  assert.equal(monthsInPeriod("monthly"), 1);
  assert.equal(monthsInPeriod("yearly"), 12);
  assert.equal(codesForInvoice({ billingReason: "subscription_create", period: "yearly", codesPerMonth: 1, amountPaid: 29000 }), 12);
  assert.equal(codesForInvoice({ billingReason: "subscription_cycle", period: "monthly", codesPerMonth: 5, amountPaid: 9900 }), 5);
});

test("only the first invoice and renewals add codes", () => {
  for (const billingReason of ["subscription_update", "manual", "subscription_threshold", null, undefined]) {
    assert.equal(codesForInvoice({ billingReason, period: "monthly", codesPerMonth: 5, amountPaid: 9900 }), 0);
  }
});

test("switching to yearly starts a new year and adds its codes", () => {
  assert.equal(
    codesForInvoice({ billingReason: "subscription_update", period: "yearly", codesPerMonth: 1, amountPaid: 26100, startedNewPeriod: true }),
    12,
  );
});

test("a free invoice (100 % coupon) adds no codes", () => {
  assert.equal(codesForInvoice({ billingReason: "subscription_create", period: "monthly", codesPerMonth: 5, amountPaid: 0 }), 0);
});

test("a broken limit adds no codes instead of throwing", () => {
  assert.equal(codesForInvoice({ billingReason: "subscription_cycle", period: "monthly", codesPerMonth: -3, amountPaid: 2900 }), 0);
  assert.equal(codesForInvoice({ billingReason: "subscription_cycle", period: "monthly", codesPerMonth: 1.5, amountPaid: 2900 }), 0);
});

test("a second checkout is blocked while a subscription is still open", () => {
  for (const s of ["active", "trialing", "past_due", "incomplete", "unpaid", "paused"]) assert.ok(isOpenSubscriptionStatus(s));
  for (const s of ["canceled", "incomplete_expired"]) assert.ok(!isOpenSubscriptionStatus(s));
});

test("a renewal reminder goes out once per planned charge, only when money will be taken", () => {
  const base = { subscriptionId: "sub_1", status: "active", cancelAtPeriodEnd: false, amountDue: 2900, currency: "eur", chargeAt: 1798761600 };
  assert.deepEqual(renewalReminder(base), {
    key: "renewal-sub_1-1798761600",
    chargeAt: "2027-01-01T00:00:00.000Z",
    amount: 2900,
    currency: "eur",
  });
  assert.equal(renewalReminder({ ...base, cancelAtPeriodEnd: true }), null);
  assert.equal(renewalReminder({ ...base, status: "canceled" }), null);
  assert.equal(renewalReminder({ ...base, status: "paused" }), null);
  assert.equal(renewalReminder({ ...base, amountDue: 0 }), null);
  assert.equal(renewalReminder({ ...base, chargeAt: null }), null);
  assert.ok(renewalReminder({ ...base, status: "past_due" }));
});
