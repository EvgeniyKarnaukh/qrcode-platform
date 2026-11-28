import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveRedirect } from "./resolve.ts";
import { parseRedirectRecord, type RedirectRecord } from "./record.ts";

const base: RedirectRecord = {
  v: 1,
  codeId: "c1",
  ownerId: "u1",
  status: "active",
  contentType: "url",
  destination: "https://example.com/menu",
  updatedAt: "2026-11-28T00:00:00.000Z",
};

test("promise: an active paid code redirects", () => {
  assert.deepEqual(resolveRedirect(base), { kind: "redirect", location: "https://example.com/menu" });
});

test("promise: an archived code still redirects", () => {
  assert.deepEqual(resolveRedirect({ ...base, status: "archived" }), {
    kind: "redirect",
    location: "https://example.com/menu",
  });
});

for (const status of ["blocked", "refunded", "disputed"] as const) {
  test(`only the explicit exception "${status}" stops a code`, () => {
    assert.deepEqual(resolveRedirect({ ...base, status }), { kind: "unavailable", reason: status });
  });
}

test("unknown slug is not-found", () => {
  assert.deepEqual(resolveRedirect(null), { kind: "not-found" });
});

test("non-http destinations are never followed", () => {
  for (const destination of ["javascript:alert(1)", "data:text/html,x", "not a url", null]) {
    assert.deepEqual(resolveRedirect({ ...base, destination }), {
      kind: "unavailable",
      reason: "no-destination",
    });
  }
});

test("content codes render a page instead of redirecting", () => {
  const record = { ...base, contentType: "wifi" as const, destination: null };
  assert.deepEqual(resolveRedirect(record), { kind: "content", record });
});

test("parseRedirectRecord rejects malformed KV values", () => {
  assert.equal(parseRedirectRecord(null), null);
  assert.equal(parseRedirectRecord({ ...base, v: 2 }), null);
  assert.equal(parseRedirectRecord({ ...base, status: "expired" }), null);
  assert.deepEqual(parseRedirectRecord(base), base);
});
