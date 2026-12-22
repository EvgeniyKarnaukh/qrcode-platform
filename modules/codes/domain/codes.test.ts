import { test } from "node:test";
import assert from "node:assert/strict";
import { IDS_PER_REQUEST, inChunks } from "./chunks.ts";
import { createRandomSlug, getSlugIssue, normalizeSlug } from "./slug.ts";
import { getDestinationIssue, normalizeHttpUrl } from "./destination.ts";
import { normalizeName } from "./name.ts";
import { shortLinkQrText, shortLinkUrl } from "./short-link.ts";

test("normalizeSlug keeps only a-z, 0-9 and single dashes", () => {
  assert.equal(normalizeSlug("  Café Menu!! 2026 "), "caf-menu-2026");
});

test("getSlugIssue flags empty, short and reserved slugs", () => {
  assert.equal(getSlugIssue(""), "empty");
  assert.equal(getSlugIssue("abc"), "too-short");
  assert.equal(getSlugIssue("pricing"), "reserved");
  assert.equal(getSlugIssue("menu-2026"), null);
});

test("createRandomSlug uses the readable alphabet", () => {
  const slug = createRandomSlug();
  assert.match(slug, /^[abcdefghjkmnpqrstuvwxyz23456789]{7}$/);
});

test("destinations get https by default and must be complete http urls", () => {
  assert.equal(normalizeHttpUrl("example.com/menu"), "https://example.com/menu");
  assert.equal(getDestinationIssue("example.com/menu"), null);
  assert.equal(getDestinationIssue(""), "empty");
  assert.equal(getDestinationIssue("menu"), "incomplete-host");
  assert.equal(getDestinationIssue("x".repeat(2049)), "too-long");
});

test("normalizeName trims, collapses spaces and drops empty names", () => {
  assert.equal(normalizeName("  Table   cards  "), "Table cards");
  assert.equal(normalizeName("   "), null);
  assert.equal(normalizeName("x".repeat(200))?.length, 120);
});

test("shortLinkUrl joins base and slug without double slashes", () => {
  assert.equal(shortLinkUrl("https://ltqr.net/", "abc2345"), "https://ltqr.net/abc2345");
  assert.equal(shortLinkUrl("https://site.test/qr", "abc2345"), "https://site.test/qr/abc2345");
});

test("a typo in the domain ending is caught before payment", () => {
  assert.equal(getDestinationIssue("https://lifetimeqrcode.com2"), "incomplete-host");
  assert.equal(getDestinationIssue("https://cafe.ie/menu"), null);
  assert.equal(getDestinationIssue("https://xn--caf-dma.xn--p1ai"), null);
});

test("shortLinkQrText upper-cases only short-domain links", () => {
  assert.equal(shortLinkQrText("https://ltqr.net/z8te8pw", true), "HTTPS://LTQR.NET/Z8TE8PW");
  assert.equal(shortLinkQrText("https://site.test/qr/z8te8pw", false), "https://site.test/qr/z8te8pw");
});

test("dynamic codes open only https and never hide the real host behind user@", () => {
  assert.equal(getDestinationIssue("http://example.com/menu"), "not-https");
  assert.equal(getDestinationIssue("HTTP://example.com/menu"), "not-https");
  assert.equal(getDestinationIssue("http://example.com/menu", { httpsOnly: false }), null);
  assert.equal(getDestinationIssue("https://example.com/menu"), null);
  assert.equal(getDestinationIssue("https://bank.ie@evil.example/login"), "credentials");
  assert.equal(getDestinationIssue("https://user:pass@example.com"), "credentials");
});

test("long id lists are sent in parts, results stay in order, and an error is not swallowed", async () => {
  const ids = Array.from({ length: 1000 }, (_, i) => i);
  const sizes: number[] = [];
  const back = await inChunks(ids, async (part) => (sizes.push(part.length), part));
  assert.deepEqual(back, ids);
  assert.deepEqual(sizes, Array(10).fill(IDS_PER_REQUEST));
  await assert.rejects(inChunks(ids, async (part) => (part.includes(450) ? Promise.reject(new Error("part 5")) : part)), /part 5/);
});
