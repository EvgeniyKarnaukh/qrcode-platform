import { test } from "node:test";
import assert from "node:assert/strict";
import { filtersActive, labelName, parseCodeFilters } from "./organization.ts";

test("label names trim whitespace, reject empty, control characters and oversized names", () => {
  assert.equal(labelName("  Menus  "), "Menus");
  assert.equal(labelName(""), null);
  assert.equal(labelName("a\nb"), null);
  assert.equal(labelName("x".repeat(81)), null);
});

test("dashboard filters accept literal text, validated UUIDs and archived status", () => {
  const id = "c3141980-258d-4959-b46f-e8906b03a319";
  assert.deepEqual(parseCodeFilters({ q: "  50%_off  ", folder: id, tag: "invalid", status: "archived" }),
    { q: "50%_off", folder: id, tag: "", status: "archived" });
  assert.equal(filtersActive(parseCodeFilters({ q: ["one", "two"], status: "unknown" })), false);
  assert.equal(parseCodeFilters({ q: "x".repeat(3000) }).q.length, 2048);
});
