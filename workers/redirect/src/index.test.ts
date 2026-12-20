import { test } from "node:test";
import assert from "node:assert/strict";
import { CRON_JOBS, handleRequest, handleScheduled, type Env, type ScanMessage } from "./index.ts";

const record = {
  v: 1,
  codeId: "6f1c2a8e-3b4d-4c5e-9f60-718293a4b5c6",
  ownerId: "u1",
  status: "active",
  contentType: "url",
  destination: "https://example.com/menu",
  updatedAt: "2026-11-28T00:00:00.000Z",
};

function setup(kv: Record<string, unknown>) {
  const sent: ScanMessage[] = [];
  const waits: Promise<unknown>[] = [];
  const originCalls: string[] = [];
  globalThis.fetch = (async (input: Request) => {
    originCalls.push(input.url);
    return new Response("origin", { status: 200 });
  }) as typeof fetch;
  const env = {
    CODES: { get: async (key: string) => kv[key] ?? null },
    SCANS: { send: async (m: ScanMessage) => void sent.push(m) },
    ORIGIN_URL: "https://origin.test",
    SHORT_HOSTS: "ltqr.net",
  } as unknown as Env;
  const ctx = { waitUntil: (p: Promise<unknown>) => void waits.push(p) } as unknown as ExecutionContext;
  return { env, ctx, sent, waits, originCalls };
}

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const scan = (url: string, ua = IPHONE, init: RequestInit = {}) =>
  new Request(url, { ...init, headers: { "user-agent": ua, "cf-connecting-ip": "203.0.113.7" } });

test("a code in KV redirects at the edge and queues a scan", async () => {
  const s = setup({ "code:menu-2026": record });
  const res = await handleRequest(scan("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  await Promise.all(s.waits);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://example.com/menu");
  assert.equal(s.sent.length, 1);
  assert.equal(s.originCalls.length, 0);
});

test("codex: the queued scan holds no IP address and no user agent", async () => {
  const s = setup({ "code:menu-2026": record });
  await handleRequest(scan("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  await Promise.all(s.waits);
  assert.deepEqual(Object.keys(s.sent[0]).sort(), ["codeId", "country", "day", "device", "os"]);
  assert.equal(s.sent[0].device, "mobile");
  assert.equal(s.sent[0].os, "ios");
  assert.equal(s.sent[0].country, "XX");
  const body = JSON.stringify(s.sent[0]);
  assert.ok(!body.includes("203.0.113.7") && !body.includes("Mozilla"));
});

test("link previews and bots redirect but are not counted", async () => {
  const s = setup({ "code:menu-2026": record });
  const res = await handleRequest(scan("https://qr.test/qr/menu-2026", "WhatsApp/2.24.1 A"), s.env, s.ctx);
  await Promise.all(s.waits);
  assert.equal(res.status, 302);
  assert.equal(s.sent.length, 0);
});

test("a code with counting off redirects and queues nothing", async () => {
  const s = setup({ "code:menu-2026": { ...record, analytics: false } });
  const res = await handleRequest(scan("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  await Promise.all(s.waits);
  assert.equal(res.status, 302);
  assert.equal(s.sent.length, 0);
});

test("an unexpected analytics value never stops a redirect", async () => {
  const s = setup({ "code:menu-2026": { ...record, analytics: "yes" } });
  const res = await handleRequest(scan("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  assert.equal(res.status, 302);
});

test("an archived code still redirects", async () => {
  const s = setup({ "code:menu-2026": { ...record, status: "archived" } });
  const res = await handleRequest(new Request("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  assert.equal(res.status, 302);
});

test("a blocked code shows the paused page and records nothing", async () => {
  const s = setup({ "code:menu-2026": { ...record, status: "blocked" } });
  const res = await handleRequest(new Request("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  assert.equal(res.status, 410);
  assert.equal(s.sent.length, 0);
});

test("a KV miss falls back to the origin app", async () => {
  const s = setup({});
  const res = await handleRequest(new Request("https://qr.test/qr/unknown1"), s.env, s.ctx);
  assert.equal(res.status, 200);
  assert.deepEqual(s.originCalls, ["https://origin.test/qr/unknown1"]);
});

test("a failing scan queue never breaks the redirect", async () => {
  const s = setup({ "code:menu-2026": record });
  (s.env.SCANS as unknown as { send: () => Promise<void> }).send = async () => {
    throw new Error("queue down");
  };
  const res = await handleRequest(scan("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  await Promise.all(s.waits);
  assert.equal(res.status, 302);
});

test("the short domain serves /<slug> from the same KV record", async () => {
  const s = setup({ "code:menu-2026": record });
  const res = await handleRequest(new Request("https://ltqr.net/menu-2026"), s.env, s.ctx);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://example.com/menu");
});

test("upper-case short links from QR pictures open the same code", async () => {
  const s = setup({ "code:menu-2026": record });
  const res = await handleRequest(new Request("HTTPS://LTQR.NET/MENU-2026"), s.env, s.ctx);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://example.com/menu");

  const miss = setup({});
  await handleRequest(new Request("HTTPS://LTQR.NET/ABC2345"), miss.env, miss.ctx);
  assert.deepEqual(miss.originCalls, ["https://origin.test/qr/abc2345"]);
});

test("a short-domain KV miss reaches the app fallback at /qr/<slug>", async () => {
  const s = setup({});
  await handleRequest(new Request("https://ltqr.net/abc2345"), s.env, s.ctx);
  assert.deepEqual(s.originCalls, ["https://origin.test/qr/abc2345"]);
});

test("other paths on the short domain go to the app unchanged", async () => {
  const s = setup({});
  await handleRequest(new Request("https://ltqr.net/favicon.ico"), s.env, s.ctx);
  assert.deepEqual(s.originCalls, ["https://origin.test/favicon.ico"]);
});

test("root paths on the main site are never treated as codes", async () => {
  const s = setup({ "code:pricing": record });
  await handleRequest(new Request("https://lifetimeqrcode.com/pricing"), s.env, s.ctx);
  assert.deepEqual(s.originCalls, ["https://origin.test/pricing"]);
});

test("/__health answers from KV without calling the app", async () => {
  const s = setup({ "health:edge": { reconciledAt: "2026-11-29T03:17:00.000Z" } });
  const res = await handleRequest(new Request("https://ltqr.net/__health"), s.env, s.ctx);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, reconciledAt: "2026-11-29T03:17:00.000Z" });
  assert.equal(s.originCalls.length, 0);
});

test("/__health fails when KV cannot be read", async () => {
  const s = setup({});
  (s.env as unknown as { CODES: { get: () => Promise<never> } }).CODES.get = async () => {
    throw new Error("kv down");
  };
  const res = await handleRequest(new Request("https://ltqr.net/__health"), s.env, s.ctx);
  assert.equal(res.status, 503);
});

test("cron calls the app's edge-sync job with the shared secret", async () => {
  const calls: { url: string; auth: string | null }[] = [];
  globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
    calls.push({ url: String(input), auth: new Headers(init?.headers).get("authorization") });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  const env = { ORIGIN_URL: "https://origin.test", CRON_SECRET: "s3cret" } as unknown as Env;
  await handleScheduled({ cron: "*/10 * * * *" }, env);
  await handleScheduled({ cron: "47 3 * * *" }, env);
  assert.deepEqual(calls, [
    { url: "https://origin.test/api/cron/edge-sync?job=retry", auth: "Bearer s3cret" },
    { url: "https://origin.test/api/cron/edge-sync?job=reconcile", auth: "Bearer s3cret" },
  ]);
});

test("every cron in wrangler.jsonc maps to a job", async () => {
  const { readFile } = await import("node:fs/promises");
  const config = await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  const crons = [...config.matchAll(/"crons":\s*\[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((c) => c[1]));
  assert.ok(crons.length > 0);
  for (const cron of crons) assert.ok(CRON_JOBS[cron], cron);
});
