import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bearerKey,
  decodeCursor,
  encodeCursor,
  idempotencyKey,
  isKeyShaped,
  missedDays,
  MAX_CREATE,
  parseCreateBody,
  parseLimit,
  parseUpdateBody,
  webhookUrlIssue,
} from "./api.ts";

const key = `ltqr_sk_${"a".repeat(43)}`;

test("only well-formed bearer keys are read", () => {
  assert.equal(bearerKey(`Bearer ${key}`), key);
  assert.equal(bearerKey(`bearer   ${key}`), key);
  assert.equal(bearerKey(key), null);
  assert.equal(bearerKey("Bearer ltqr_sk_short"), null);
  assert.equal(bearerKey(null), null);
  assert.equal(isKeyShaped(`sk_live_${"a".repeat(43)}`), false);
});

test("list limits are 1–200, default 50", () => {
  assert.equal(parseLimit(null), 50);
  assert.equal(parseLimit("200"), 200);
  assert.equal(parseLimit("0"), null);
  assert.equal(parseLimit("201"), null);
  assert.equal(parseLimit("1e2"), null);
});

test("cursors round-trip and junk is refused", () => {
  const cursor = { createdAt: "2026-12-21T10:00:00.000Z", id: "0b0b0b0b-0000-4000-8000-000000000000" };
  assert.deepEqual(decodeCursor(encodeCursor(cursor)), cursor);
  assert.equal(decodeCursor(null), null);
  assert.equal(decodeCursor("not-json"), "invalid");
  assert.equal(decodeCursor(Buffer.from('["x","y"]').toString("base64url")), "invalid");
  const sneaky = JSON.stringify(['Jan 1 2026 (",id.gt.0)', "0b0b0b0b-0000-4000-8000-000000000000"]);
  assert.equal(decodeCursor(Buffer.from(sneaky).toString("base64url")), "invalid");
});

test("missed webhook days are caught up, at most a week back", () => {
  assert.deepEqual(missedDays(null, "2026-12-20"), ["2026-12-20"]);
  assert.deepEqual(missedDays("2026-12-20", "2026-12-20"), []);
  assert.deepEqual(missedDays("2026-12-17", "2026-12-20"), ["2026-12-18", "2026-12-19", "2026-12-20"]);
  assert.equal(missedDays("2026-11-01", "2026-12-20").length, 7);
});

test("idempotency keys are visible ASCII, 8–100 characters", () => {
  assert.equal(idempotencyKey(null), null);
  assert.equal(idempotencyKey("order-12345"), "order-12345");
  assert.equal(idempotencyKey("short"), "invalid");
  assert.equal(idempotencyKey("has space here"), "invalid");
});

test("create accepts one code or a list, up to the maximum", () => {
  assert.deepEqual(parseCreateBody({ destination: "https://a.example" }), [{ destination: "https://a.example", name: null }]);
  assert.deepEqual(parseCreateBody({ codes: [{ destination: "https://a.example", name: "Menu" }] }), [
    { destination: "https://a.example", name: "Menu" },
  ]);
  assert.equal(parseCreateBody({ codes: [] }), null);
  assert.equal(parseCreateBody({ codes: Array.from({ length: MAX_CREATE + 1 }, () => ({ destination: "https://a.example" })) }), null);
  assert.equal(parseCreateBody({ destination: 5 }), null);
  assert.equal(parseCreateBody([]), null);
});

test("update takes known fields only", () => {
  assert.deepEqual(parseUpdateBody({ name: null, archived: true }), { name: null, archived: true });
  assert.equal(parseUpdateBody({}), null);
  assert.equal(parseUpdateBody({ status: "blocked" }), null);
  assert.equal(parseUpdateBody({ archived: "yes" }), null);
  assert.equal(parseUpdateBody({ owner_id: "x", name: "a" }), null);
});

test("webhooks go to public HTTPS hosts only", () => {
  assert.equal(webhookUrlIssue("https://hooks.agency.com/ltqr"), null);
  assert.equal(webhookUrlIssue("http://hooks.agency.com"), "https-only");
  assert.equal(webhookUrlIssue("https://127.0.0.1/x"), "private-host");
  assert.equal(webhookUrlIssue("https://[::1]/x"), "private-host");
  assert.equal(webhookUrlIssue("https://localhost/x"), "private-host");
  assert.equal(webhookUrlIssue("https://db.internal/x"), "private-host");
  assert.equal(webhookUrlIssue("https://2130706433/x"), "private-host");
  assert.equal(webhookUrlIssue("https://hooks.agency.com:8443/x"), "private-host");
  assert.equal(webhookUrlIssue("https://user:pw@hooks.agency.com/x"), "invalid");
  assert.equal(webhookUrlIssue("nope"), "invalid");
  assert.equal(webhookUrlIssue("https://localhost./x"), "private-host");
  assert.equal(webhookUrlIssue("https://metadata.google.internal./x"), "private-host");
  assert.equal(webhookUrlIssue("https://hooks.agency.com./x"), null);
});
