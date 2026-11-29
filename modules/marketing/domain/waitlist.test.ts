import assert from "node:assert/strict";
import { test } from "node:test";
import { parseWaitlistSignup } from "./waitlist.ts";

test("accepts a business sign-up and normalises the email", () => {
  const result = parseWaitlistSignup({ email: "  Anna@YourCafe.com ", plan: "business", period: "monthly" });
  assert.deepEqual(result, {
    ok: true,
    value: { email: "anna@yourcafe.com", plan: "business", period: "monthly", company: null },
  });
});

test("defaults the period to yearly for subscriptions and drops it for others", () => {
  const sub = parseWaitlistSignup({ email: "a@b.ie", plan: "agency", period: "weekly" });
  assert.equal(sub.ok && sub.value.period, "yearly");
  const partner = parseWaitlistSignup({ email: "a@b.ie", plan: "partner", period: "monthly" });
  assert.equal(partner.ok && partner.value.period, null);
});

test("rejects a bad email or an unknown plan", () => {
  assert.deepEqual(parseWaitlistSignup({ email: "nope", plan: "business" }), { ok: false, issue: "email" });
  assert.deepEqual(parseWaitlistSignup({ email: "a@b.ie", plan: "pro" }), { ok: false, issue: "plan" });
  assert.deepEqual(parseWaitlistSignup({ email: "a@b.ie" }), { ok: false, issue: "plan" });
});

test("trims the company name and limits its length", () => {
  const ok = parseWaitlistSignup({ email: "a@b.ie", plan: "partner", company: "  Signs   Dublin " });
  assert.equal(ok.ok && ok.value.company, "Signs Dublin");
  assert.deepEqual(parseWaitlistSignup({ email: "a@b.ie", plan: "partner", company: "x".repeat(121) }), {
    ok: false,
    issue: "company-too-long",
  });
});
