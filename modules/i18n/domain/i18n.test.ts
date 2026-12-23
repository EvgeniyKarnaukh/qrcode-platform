import assert from "node:assert/strict";
import { test } from "node:test";
import { format, formatDate, formatParts, formatPrice, plural } from "./format.ts";
import { href, isLocale, languageAlternates, relocalize, splitLocale, localeFromAcceptLanguage } from "./locales.ts";
import { defineMessages, mergeFallback } from "./messages.ts";

test("English paths have no prefix", () => {
  assert.equal(href("en", "/create"), "/create");
  assert.equal(href("en", "pricing"), "/pricing");
  assert.equal(href("en", "/"), "/");
});

test("splitLocale treats unknown prefixes as English paths", () => {
  assert.deepEqual(splitLocale("/create"), { locale: "en", path: "/create", prefixed: false });
  assert.deepEqual(splitLocale("/en"), { locale: "en", path: "/", prefixed: true });
  assert.deepEqual(splitLocale("/en/create/done"), { locale: "en", path: "/create/done", prefixed: true });
  assert.deepEqual(splitLocale("/english"), { locale: "en", path: "/english", prefixed: false });
  assert.equal(isLocale("xx"), false);
});

test("hreflang alternates include x-default", () => {
  assert.deepEqual(languageAlternates("/pricing"), { en: "/pricing", de: "/de/pricing", fr: "/fr/pricing", es: "/es/pricing", it: "/it/pricing", pt: "/pt/pricing", nl: "/nl/pricing", pl: "/pl/pricing", uk: "/uk/pricing", tr: "/tr/pricing", "x-default": "/pricing" });
});

test("format fills placeholders and keeps unknown ones visible", () => {
  assert.equal(format("Buy {count} codes for {price}", { count: 10, price: "€199" }), "Buy 10 codes for €199");
  assert.equal(format("Hi {name}", {}), "Hi {name}");
});

test("plural picks the form by count", () => {
  const forms = { one: "{count} code", other: "{count} codes" };
  assert.equal(plural("en", 1, forms), "1 code");
  assert.equal(plural("en", 1000, forms), "1,000 codes");
  assert.equal(plural("en", 0, { ...forms, zero: "No codes yet" }), "No codes yet");
  assert.equal(plural("en", 0, forms), "0 codes");
});

test("prices drop cents only when whole", () => {
  assert.equal(formatPrice("en", 2900), "€29");
  assert.equal(formatPrice("uk", 2900), "29\u00a0€");
  assert.equal(formatPrice("en", 1990), "€19.90");
  assert.equal(formatPrice("pt", 2900).replace(/\s/g, " "), "29 €");
});

test("a partial translation falls back to English key by key", () => {
  const en = { title: "Pricing", nav: { home: "Home", codes: "My codes" }, list: ["a", "b"] };
  const merged = mergeFallback(en, { nav: { home: "Startseite" }, list: ["x"] });
  assert.deepEqual(merged, { title: "Pricing", nav: { home: "Startseite", codes: "My codes" }, list: ["x"] });
  assert.deepEqual(mergeFallback(en, { title: 5 }), en);
});

test("a catalog without a translation returns English", async () => {
  const catalog = defineMessages({ hello: "Hello" });
  assert.equal((await catalog.load("en")).hello, "Hello");
});

test("formatParts keeps rich values inside one sentence", () => {
  const bold = { tag: "strong" };
  assert.deepEqual(formatParts("Sent to {email}. Open it.", { email: bold }), ["Sent to ", bold, ". Open it."]);
});

test("a translation may add plural forms English does not have", () => {
  const en = { scans: { one: "{count} scan", other: "{count} scans" }, list: { other: "Other", web: "Web" } };
  const forms = { one: "{count} skan", few: "{count} skany", many: "{count} skanów", other: "{count} skanu" };
  const merged = mergeFallback(en, { scans: forms, list: { extra: "x" } }) as { scans: typeof forms; list: object };
  assert.deepEqual(merged.scans, forms);
  assert.deepEqual(merged.list, en.list);
  const words = [1, 2, 5, 12, 21, 22].map((n) => plural("pl", n, merged.scans));
  assert.deepEqual(words, ["1 skan", "2 skany", "5 skanów", "12 skanów", "21 skanów", "22 skany"]);
});

test("a sign-in target moves to the page's language and keeps its query", () => {
  assert.equal(relocalize("uk", "/dashboard"), "/uk/dashboard");
  assert.equal(relocalize("de", "/uk/dashboard/bulk?batch=1"), "/de/dashboard/bulk?batch=1");
  assert.equal(relocalize("en", "/fr/invite/abc#x"), "/invite/abc#x");
});

test("Ukrainian dates have no abbreviation full stop, so sentences end with one", () => {
  assert.equal(formatDate("uk", "2026-12-22T00:00:00Z"), "22 грудня 2026");
});

test("Accept-Language picks the best language the site speaks", () => {
  assert.equal(localeFromAcceptLanguage("uk-UA,uk;q=0.9,en;q=0.8"), "uk");
  assert.equal(localeFromAcceptLanguage("en;q=0.3, de-AT;q=0.9"), "de");
  assert.equal(localeFromAcceptLanguage("ja,pl;q=0.5"), "pl");
  assert.equal(localeFromAcceptLanguage("de;q=0,fr"), "fr");
  for (const none of [null, undefined, "", "*", "ja", "<script>;q=x"]) assert.equal(localeFromAcceptLanguage(none), "en");
});
