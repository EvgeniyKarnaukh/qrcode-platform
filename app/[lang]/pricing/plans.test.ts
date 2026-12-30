import { test } from "node:test";
import assert from "node:assert/strict";
import "../../../modules/testing.ts";
import pricing from "../../../messages/pricing/en.ts";

const { planFeatures } = await import("./plans.ts");

for (const plan of ["business", "agency"] as const) {
  test(`${plan}: pricing does not advertise forms or connections when PAGE_FORMS is off`, () => {
    const rows = planFeatures(plan, "en", pricing.subs, {
      customDomain: true, pageForm: false, pageBooking: true, connections: true,
    });
    const keys = rows.map(row => row.key);
    assert.ok(!keys.includes("page_form"));
    assert.ok(!keys.includes("connections"));
    assert.ok(keys.includes("page_booking"), "booking link has its own switch");
  });

  test(`${plan}: optional hosted-page rows require their respective switches`, () => {
    const flags = { customDomain: true, pageForm: true, pageBooking: false, connections: false };
    const mailOnly = planFeatures(plan, "en", pricing.subs, flags).map(row => row.key);
    assert.ok(mailOnly.includes("page_form"));
    assert.ok(!mailOnly.includes("page_booking"));
    assert.ok(!mailOnly.includes("connections"));
    const all = planFeatures(plan, "en", pricing.subs, { ...flags, pageBooking: true, connections: true });
    for (const key of ["page_form", "page_booking", "connections"] as const) {
      assert.deepEqual(all.find(row => row.key === key), { key, text: pricing.subs.features[key] });
    }
  });
}
