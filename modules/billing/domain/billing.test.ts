import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPrice, SKUS } from "./catalog.ts";

test("one permanent code costs €29 incl. VAT, as in the business plan", () => {
  assert.equal(SKUS.permanent_single.amount, 2900);
  assert.equal(formatPrice(SKUS.permanent_single.amount, "eur"), "€29");
});

test("formatPrice keeps cents when there are any", () => {
  assert.equal(formatPrice(1995, "eur"), "€19.95");
  assert.equal(formatPrice(500, "usd"), "5 USD");
});
