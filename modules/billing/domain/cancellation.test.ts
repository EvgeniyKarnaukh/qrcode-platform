import assert from "node:assert/strict";
import { test } from "node:test";
import { canStillCancel, lastCancelDay, parseStatement, quoteOf, refundOfPart, type CancellationPart } from "./cancellation.ts";

const part = (values: Partial<CancellationPart> = {}): CancellationPart => ({
  source: "invoice-1", payment: "pi_1", paid: 29000, paidAt: "2026-12-23T10:00:00Z", period: "yearly", codes: 24, used: 0, currency: "eur", ...values,
});
const at = (iso: string) => new Date(iso);

test("a yearly plan charges the larger share: codes (the example in the Terms)", () => {
  const quote = quoteOf([part({ used: 2 })], at("2026-12-26T11:00:00Z"));
  assert.deepEqual([quote.kept, quote.refund, quote.basis], [2417, 26583, "codes"]);
});

test("a yearly plan charges the larger share: days", () => {
  const quote = quoteOf([part({ used: 0 })], at("2027-01-02T11:00:00Z"));
  assert.deepEqual([quote.days, quote.periodDays, quote.basis], [10, 365, "days"]);
  assert.equal(quote.kept, Math.round((29000 * 10) / 365));
});

test("cancelled on the first day with nothing used, everything goes back", () => {
  const quote = quoteOf([part()], at("2026-12-24T09:59:00Z"));
  assert.deepEqual([quote.kept, quote.refund, quote.basis], [0, 29000, "nothing"]);
});

test("a used code always keeps at least a cent, so the refund is never in full (ADR 0003)", () => {
  const cheap = [part({ paid: 10, codes: 100, used: 1 })];
  assert.equal(quoteOf(cheap, at("2026-12-23T11:00:00Z")).refund, 9);
});

test("all codes used: nothing to return", () => {
  assert.equal(quoteOf([part({ used: 24 })], at("2026-12-23T11:00:00Z")).refund, 0);
});

test("a pack charges only codes, however many days passed", () => {
  const pack = part({ paid: 19900, period: null, codes: 10, used: 3 });
  assert.deepEqual([quoteOf([pack], at("2027-01-05T10:00:00Z")).refund, quoteOf([pack], at("2027-01-05T10:00:00Z")).kept], [13930, 5970]);
});

test("a monthly period follows the calendar", () => {
  assert.equal(quoteOf([part({ period: "monthly", paidAt: "2027-01-31T10:00:00Z" })], at("2027-02-01T10:00:00Z")).periodDays, 28);
});

test("after a change from monthly to yearly, the first payment is charged only until the change", () => {
  const monthly = part({ source: "a", paid: 3000, period: "monthly", codes: 2, paidAt: "2027-01-01T10:00:00Z" });
  const yearly = part({ source: "b", paid: 26500, paidAt: "2027-01-04T10:00:00Z" });
  const parts = [monthly, yearly];
  const now = at("2027-01-10T10:00:00Z");
  assert.equal(refundOfPart(monthly, parts, now), 3000 - Math.round((3000 * 3) / 31));
  assert.equal(refundOfPart(yearly, parts, now), 26500 - Math.round((26500 * 6) / 365));
  const quote = quoteOf(parts, now);
  assert.equal(quote.basis, "mixed");
  assert.equal(quote.refund, refundOfPart(monthly, parts, now) + refundOfPart(yearly, parts, now));
});

test("the 14 days start the day after, in Ireland, and roll over weekends and public holidays", () => {
  assert.equal(lastCancelDay("2026-12-23T10:00:00Z"), "2027-01-06"); // a Wednesday
  assert.equal(lastCancelDay("2026-12-18T10:00:00Z"), "2027-01-04"); // New Year's Day, then a weekend
  assert.equal(lastCancelDay("2027-03-15T10:00:00Z"), "2027-03-30"); // Easter Monday
  assert.equal(lastCancelDay("2027-07-01T23:30:00Z"), "2027-07-16"); // already 2 July in Dublin
  assert.equal(lastCancelDay("2027-01-18T10:00:00Z"), "2027-02-02"); // St Brigid's Day, first Monday
  assert.equal(lastCancelDay("2027-07-19T10:00:00Z"), "2027-08-03"); // August holiday
  assert.equal(lastCancelDay("2027-10-11T10:00:00Z"), "2027-10-26"); // October holiday
});

test("the whole last day counts, to midnight in Dublin", () => {
  assert.equal(canStillCancel("2026-12-23T10:00:00Z", at("2027-01-06T23:59:59Z")), true);
  assert.equal(canStillCancel("2026-12-23T10:00:00Z", at("2027-01-07T00:00:00Z")), false);
});

test("a statement needs a name without links and an email address", () => {
  assert.deepEqual(parseStatement({ name: "  Anna   Doyle ", email: " Anna@YourCafe.com " }), { ok: true, value: { name: "Anna Doyle", email: "anna@yourcafe.com" } });
  for (const name of ["", " ", "win at https://bad.example", "www.bad.example", "<b>Anna</b>", "a".repeat(101)]) {
    assert.deepEqual(parseStatement({ name, email: "anna@yourcafe.com" }), { ok: false, issue: "name" }, name);
  }
  for (const email of ["", "anna", "anna@cafe", "anna @cafe.com", "a@b.com,c@d.com x"]) {
    assert.deepEqual(parseStatement({ name: "Anna", email }), { ok: false, issue: "email" }, email);
  }
});
