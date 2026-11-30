import { test } from "node:test";
import assert from "node:assert/strict";
import { handleBatch, toReceipts, type Env } from "./index.ts";

const CODE = "6f1c2a8e-3b4d-4c5e-9f60-718293a4b5c6";
const good = { codeId: CODE, day: "2026-11-29", country: "ie", device: "mobile", os: "ios" };

function batch(bodies: unknown[]) {
  const state = { acked: false, retried: 0 };
  const b = {
    queue: "qrcode-scans",
    messages: bodies.map((body, i) => ({ id: `m${i}`, body, attempts: 1, timestamp: new Date(), ack() {}, retry() {} })),
    ackAll: () => void (state.acked = true),
    retryAll: () => void state.retried++,
  } as unknown as MessageBatch<unknown>;
  return { b, state };
}

const env: Env = { SUPABASE_URL: "https://db.test/", SUPABASE_SECRET_KEY: "sb_secret_x" };

test("receipts keep the message id for de-duplication and normalize the country", () => {
  assert.deepEqual(toReceipts([{ id: "abc", body: good }]), [{ id: "abc", ...good, country: "IE" }]);
});

test("malformed messages are dropped, never sent to the database", () => {
  const bad = [null, "x", { ...good, codeId: "c1" }, { ...good, device: "fridge" }, { ...good, day: "29.11.2026" }];
  assert.deepEqual(toReceipts(bad.map((body, i) => ({ id: String(i), body }))), []);
});

test("a batch goes to Supabase in one call and is acked", async () => {
  const calls: { url: string; body: unknown; key: string | null }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)), key: new Headers(init.headers).get("apikey") });
    return new Response("2", { status: 200 });
  }) as typeof fetch;
  const { b, state } = batch([good, good]);
  await handleBatch(b, env);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://db.test/rest/v1/rpc/analytics_record_scans");
  assert.equal(calls[0].key, "sb_secret_x");
  assert.equal((calls[0].body as { p_scans: unknown[] }).p_scans.length, 2);
  assert.equal(state.acked, true);
});

test("a database error retries the batch instead of losing scans", async () => {
  globalThis.fetch = (async () => new Response("down", { status: 503 })) as unknown as typeof fetch;
  const { b, state } = batch([good]);
  await handleBatch(b, env);
  assert.equal(state.acked, false);
  assert.equal(state.retried, 1);
});

test("a batch of only malformed messages is acked without a database call", async () => {
  let called = false;
  globalThis.fetch = (async () => ((called = true), new Response(""))) as unknown as typeof fetch;
  const { b, state } = batch([null]);
  await handleBatch(b, env);
  assert.equal(called, false);
  assert.equal(state.acked, true);
});
