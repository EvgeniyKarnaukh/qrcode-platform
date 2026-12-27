import { test } from "node:test";
import assert from "node:assert/strict";
import { invoiceSeller, isManagedValue, returningCustomerParams, sellerCheckoutParams, sellerOf } from "./managed.ts";

const shared = { branding_settings: { display_name: "Lifetime QR Code" } };

test("managed payments are on only when the switch says so", () => {
  for (const value of ["on", " ON "]) assert.equal(isManagedValue(value), true);
  for (const value of [undefined, "", "off", "false", "0", "true?"]) assert.equal(isManagedValue(value), false);
});

test("a managed session carries none of the parameters Stripe refuses", () => {
  const params = sellerCheckoutParams(true, "en", "text");
  assert.deepEqual(params, { ...shared, locale: "en", managed_payments: { enabled: true } });
  assert.deepEqual(returningCustomerParams(true, "cus_1"), { customer: "cus_1" });
});

test("the payment page speaks the page language, without English text on it", () => {
  assert.deepEqual(sellerCheckoutParams(false, "de", "text"), { ...shared, locale: "de", tax_id_collection: { enabled: true } });
  assert.equal(sellerCheckoutParams(true, "uk", "text").locale, "auto");
});

test("the ordinary checkout keeps tax ID collection and the consent reminder", () => {
  assert.deepEqual(sellerCheckoutParams(false, "en", "text"), {
    ...shared,
    locale: "en",
    tax_id_collection: { enabled: true },
    custom_text: { submit: { message: "text" } },
  });
  assert.deepEqual(returningCustomerParams(false, "cus_1"), {
    customer: "cus_1",
    customer_update: { name: "auto", address: "auto" },
  });
});

test("the seller comes from the session itself", () => {
  assert.equal(sellerOf({ managed_payments: { enabled: true } }), "link");
  assert.equal(sellerOf({ managed_payments: { enabled: false } }), "axion");
  assert.equal(sellerOf({ managed_payments: null }), "axion");
  assert.equal(sellerOf({}), "axion");
});

test("Link sold what an invoice issued by Stripe itself charges; anything else is ours", () => {
  assert.equal(invoiceSeller({ issuer: { type: "stripe" } }), "link");
  assert.equal(invoiceSeller({ issuer: { type: "self" } }), "axion");
  assert.equal(invoiceSeller({ issuer: null }), "axion");
});
