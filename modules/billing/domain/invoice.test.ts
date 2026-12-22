import { test } from "node:test";
import assert from "node:assert/strict";
import { bankDetailLines, dublinDate, isDate, namesAccount, parseEuros, parseInvoice } from "./invoice.ts";
import { receiptFromOrder } from "./receipt.ts";

const now = new Date("2026-12-22T20:00:00Z");
const form: Record<string, string> = {
  email: " Accounts@Council.ie ",
  name: "Example County Council",
  line1: "1 Main Street",
  city: "Dublin",
  postalCode: "D01 AB12",
  country: "ie",
  codes: "1000",
  total: "6,150.00",
  dueOn: "2027-01-21",
  reference: "PO 2300123",
};
const parse = (changes: Record<string, string> = {}) => parseInvoice((f) => ({ ...form, ...changes })[f] ?? "", now);

test("amounts typed the Irish or the continental way mean the same money", () => {
  for (const text of ["6900.5", "6900,50", "6,900.50", "6.900,50", "€6 900.50"]) assert.equal(parseEuros(text), 690050, text);
  assert.equal(parseEuros("6,900"), 690000);
  assert.equal(parseEuros("29"), 2900);
});

test("an unclear amount is refused, never guessed", () => {
  for (const text of ["", "0", "-5", "abc", "1.2.3", "12.345,6,7", "10.999.5", "1e5"]) assert.equal(parseEuros(text), null, text);
});

test("a correct form becomes an invoice", () => {
  const result = parse();
  assert.ok(result.ok);
  assert.equal(result.invoice.email, "accounts@council.ie");
  assert.equal(result.invoice.country, "IE");
  assert.equal(result.invoice.codes, 1000);
  assert.equal(result.invoice.total, 615000);
  assert.equal(result.invoice.taxId, null);
});

test("each wrong field is named", () => {
  const wrong = [
    ["email", { email: "council" }],
    ["name", { name: " " }],
    ["address", { line1: "" }],
    ["country", { country: "Ireland" }],
    ["codes", { codes: "1.5" }],
    ["codes", { codes: "1" }],
    ["total", { total: "0" }],
    ["dueOn", { dueOn: "2026-12-21" }],
    ["dueOn", { dueOn: "2027-02-30" }],
  ] as const;
  for (const [field, changes] of wrong) assert.deepEqual(parse(changes), { ok: false, field });
});

test("dates are real and follow Irish time", () => {
  assert.equal(isDate("2028-02-29"), true);
  assert.equal(isDate("2027-02-29"), false);
  assert.equal(dublinDate(new Date("2027-06-30T23:30:00Z")), "2027-07-01");
});

test("bank details come from the setting, one per line", () => {
  assert.deepEqual(bankDetailLines("Bank: Example; IBAN: XX00;\nBIC: YYYY"), ["Bank: Example", "IBAN: XX00", "BIC: YYYY"]);
  assert.deepEqual(bankDetailLines(undefined), []);
  assert.equal(namesAccount(bankDetailLines("Account name: Example Ltd; IBAN: XX00")), true);
  assert.equal(namesAccount(bankDetailLines("Bank: Example; IBAN: XX00")), false);
});

const row = {
  receipt_number: "LQ-2026-000009",
  receipt_issued_at: "2026-12-22T20:00:00Z",
  paid_at: "2027-01-10T10:00:00Z",
  livemode: true,
  sku: "invoice",
  quantity: 1000,
  status: "paid",
  email: "accounts@council.ie",
  currency: "eur",
  amount_total: 615000,
  amount_subtotal: 615000,
  amount_discount: 0,
  buyer_name: "Example County Council",
  buyer_address: null,
  buyer_country: "IE",
  buyer_tax_id: null,
  buyer_reference: "PO 2300123",
};

test("a paid invoice keeps its number, issue date and customer reference on the receipt", () => {
  const receipt = receiptFromOrder(row);
  assert.ok(receipt);
  assert.equal(receipt.number, "LQ-2026-000009");
  assert.equal(receipt.issuedAt, "2026-12-22T20:00:00Z");
  assert.equal(receipt.lines[0].codes, 1000);
  assert.equal(receipt.net, 500000);
  assert.equal(receipt.vat, 115000);
  assert.equal(receipt.buyer.reference, "PO 2300123");
});

test("an unpaid invoice is not a receipt", () => {
  assert.equal(receiptFromOrder({ ...row, status: "open", paid_at: null }), null);
});
