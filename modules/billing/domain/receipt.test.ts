import { test } from "node:test";
import assert from "node:assert/strict";
import { addressLines, receiptFromOrder, splitVat, type ReceiptOrderRow } from "./receipt.ts";

test("€29 incl. 23 % VAT splits into €23.58 net and €5.42 VAT", () => {
  assert.deepEqual(splitVat(2900), { net: 2358, vat: 542 });
});

test("packs split exactly: net + VAT always equals what was paid", () => {
  for (const gross of [2900, 19900, 69000, 1, 99, 2321]) {
    const { net, vat } = splitVat(gross);
    assert.equal(net + vat, gross);
  }
  assert.deepEqual(splitVat(19900), { net: 16179, vat: 3721 });
  assert.deepEqual(splitVat(69000), { net: 56098, vat: 12902 });
});

const paidRow: ReceiptOrderRow = {
  receipt_number: "LQ-2026-000001",
  paid_at: "2026-11-29T18:42:00Z",
  livemode: true,
  sku: "pack_10",
  quantity: 10,
  status: "paid",
  email: "anna@yourcafe.com",
  currency: "eur",
  amount_total: 17910,
  amount_subtotal: 19900,
  amount_discount: 1990,
  buyer_name: "Anna's Café Ltd",
  buyer_address: { line1: "12 Main Street", postal_code: "D02 X285", city: "Dublin", country: "IE" },
  buyer_country: "IE",
  buyer_tax_id: "IE1234567T",
};

test("a paid order becomes a receipt with buyer, discount and VAT of what was paid", () => {
  const receipt = receiptFromOrder(paidRow);
  assert.ok(receipt);
  assert.equal(receipt.number, "LQ-2026-000001");
  assert.equal(receipt.lines[0].codes, 10);
  assert.equal(receipt.subtotal, 19900);
  assert.equal(receipt.discount, 1990);
  assert.equal(receipt.total, 17910);
  assert.equal(receipt.net + receipt.vat, 17910);
  assert.deepEqual(receipt.buyer.address, ["12 Main Street", "D02 X285 Dublin"]);
  assert.equal(receipt.buyer.taxId, "IE1234567T");
});

test("no receipt before a number is issued or for an unknown product", () => {
  assert.equal(receiptFromOrder({ ...paidRow, receipt_number: null }), null);
  assert.equal(receiptFromOrder({ ...paidRow, paid_at: null }), null);
  assert.equal(receiptFromOrder({ ...paidRow, sku: "something_else" }), null);
});

test("a refunded order keeps its receipt, marked refunded", () => {
  assert.equal(receiptFromOrder({ ...paidRow, status: "refunded" })?.status, "refunded");
});

test("address lines skip empty parts", () => {
  assert.deepEqual(addressLines(null), []);
  assert.deepEqual(addressLines({ line1: "1 Road", line2: null, city: "Cork", country: "IE" }), ["1 Road", "Cork"]);
});
