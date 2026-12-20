import { test } from "node:test";
import assert from "node:assert/strict";
import { conversionValue, DENIED, googleConsent, parseConsent, purchaseKey, serializeConsent } from "./consent.ts";

test("consent requires a valid version and explicit boolean choices", () => {
  for (const value of [undefined, "", "%", "null", encodeURIComponent('{"version":1,"advertising":true}'), encodeURIComponent('{"version":2,"analytics":true,"advertising":true}')]) {
    assert.equal(parseConsent(value), null);
  }
  for (const analytics of [true, false]) for (const advertising of [true, false]) {
    const choice = { analytics, advertising };
    assert.deepEqual(parseConsent(serializeConsent(choice)), choice);
    assert.deepEqual(googleConsent(choice), {
      ad_storage: advertising ? "granted" : "denied",
      ad_user_data: advertising ? "granted" : "denied",
      ad_personalization: advertising ? "granted" : "denied",
      analytics_storage: analytics ? "granted" : "denied",
    });
  }
  assert.equal(googleConsent(DENIED).ad_storage, "denied");
});

test("purchase deduplication accepts only bounded session identifiers", () => {
  assert.equal(purchaseKey("cs_test_123"), "ltqr_purchase_cs_test_123");
  assert.equal(purchaseKey("../bad"), null);
  assert.equal(purchaseKey(""), null);
});

test("conversion value is the euro amount actually paid, or nothing", () => {
  assert.equal(conversionValue({ total: 2900, currency: "eur" }), 29);
  assert.equal(conversionValue({ total: 1450, currency: "EUR" }), 14.5);
  assert.equal(conversionValue({ total: 0, currency: "eur" }), 0);
  assert.equal(conversionValue({ total: 2900, currency: "usd" }), null);
  assert.equal(conversionValue({ total: null, currency: "eur" }), null);
  assert.equal(conversionValue({ total: -1, currency: "eur" }), null);
  assert.equal(conversionValue({ total: 12.5, currency: "eur" }), null);
});
