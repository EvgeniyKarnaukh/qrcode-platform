import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPrice, isPackSku, packSavingPercent, pricePerCode, SKUS } from "./catalog.ts";

test("one permanent code costs €29 incl. VAT, as in the business plan", () => {
  assert.equal(SKUS.permanent_single.amount, 2900);
  assert.equal(formatPrice(SKUS.permanent_single.amount, "eur"), "€29");
});

test("formatPrice keeps cents when there are any", () => {
  assert.equal(formatPrice(1995, "eur"), "€19.95");
  assert.equal(formatPrice(500, "usd"), "5 USD");
});

test("packs match the business plan: 10 codes €199, 50 codes €690", () => {
  assert.equal(SKUS.pack_10.codes, 10);
  assert.equal(formatPrice(SKUS.pack_10.amount, "eur"), "€199");
  assert.equal(SKUS.pack_50.codes, 50);
  assert.equal(formatPrice(SKUS.pack_50.amount, "eur"), "€690");
});

test("a code in a pack is cheaper than a single code", () => {
  assert.equal(formatPrice(pricePerCode("pack_10"), "eur"), "€19.90");
  assert.equal(formatPrice(pricePerCode("pack_50"), "eur"), "€13.80");
  assert.equal(packSavingPercent("pack_10"), 31);
  assert.equal(packSavingPercent("pack_50"), 52);
});

test("only pack skus are packs", () => {
  assert.ok(isPackSku("pack_10"));
  assert.ok(isPackSku("pack_50"));
  assert.ok(!isPackSku("permanent_single"));
  assert.ok(!isPackSku("pack_1000"));
  assert.ok(!isPackSku(undefined));
});
