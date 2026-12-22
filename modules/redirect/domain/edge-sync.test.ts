import { test } from "node:test";
import assert from "node:assert/strict";
import type { RedirectRecord } from "./record.ts";
import {
  inlineBackoffMs,
  isRetryableStatus,
  planReconcile,
  queueBackoffMinutes,
  unsuccessfulKeys,
  type EdgeMetadata,
} from "./edge-sync.ts";

const rec = (slug: string, updatedAt = "2026-11-29T10:00:00.000Z", status: RedirectRecord["status"] = "active"): [string, RedirectRecord] => [
  slug,
  { v: 1, codeId: `id-${slug}`, ownerId: "u1", status, contentType: "url", destination: "https://example.com", updatedAt },
];

test("network errors, rate limits and 5xx are retried; client errors are not", () => {
  for (const s of [0, 408, 429, 500, 502, 503]) assert.equal(isRetryableStatus(s), true, String(s));
  for (const s of [400, 401, 403, 404]) assert.equal(isRetryableStatus(s), false, String(s));
});

test("inline backoff grows and the first try is immediate", () => {
  assert.deepEqual([1, 2, 3].map(inlineBackoffMs), [0, 250, 1000]);
});

test("queued writes back off but are never dropped", () => {
  assert.deepEqual([1, 2, 3, 4].map(queueBackoffMinutes), [1, 2, 4, 8]);
  assert.equal(queueBackoffMinutes(50), 360);
});

test("reconcile rewrites missing, stale, changed-status and metadata-less records", () => {
  const truth = new Map([rec("same"), rec("missing"), rec("stale", "2026-11-29T11:00:00.000Z"), rec("refunded", undefined, "refunded"), rec("old")]);
  const edge = new Map<string, EdgeMetadata | null>([
    ["same", { updatedAt: "2026-11-29T10:00:00.000Z", status: "active" }],
    ["stale", { updatedAt: "2026-11-29T10:00:00.000Z", status: "active" }],
    ["refunded", { updatedAt: "2026-11-29T10:00:00.000Z", status: "active" }],
    ["old", null],
  ]);
  assert.deepEqual(planReconcile(truth, edge), { write: ["missing", "old", "refunded", "stale"], orphans: [] });
});

test("reconcile reports keys unknown to Supabase and never plans to delete them", () => {
  const plan = planReconcile(new Map([rec("a")]), new Map([["a", { updatedAt: "2026-11-29T10:00:00.000Z", status: "active" as const }], ["ghost", null]]));
  assert.deepEqual(plan, { write: [], orphans: ["ghost"] });
});

test("a bulk write that stored most keys names the ones to try again", () => {
  assert.deepEqual([...unsuccessfulKeys({ result: { successful_key_count: 1, unsuccessful_keys: ["code:abc"] } })], ["code:abc"]);
  for (const body of [null, {}, { result: null }, { result: { unsuccessful_keys: [] } }]) assert.equal(unsuccessfulKeys(body).size, 0);
});
