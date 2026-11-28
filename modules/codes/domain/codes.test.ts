import { test } from "node:test";
import assert from "node:assert/strict";
import { createRandomSlug, getSlugIssue, normalizeSlug } from "./slug.ts";
import { getDestinationIssue, normalizeHttpUrl } from "./destination.ts";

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
