import { test } from "node:test";
import assert from "node:assert/strict";
import { handleRequest, type Env, type ScanMessage } from "./index.ts";

const record = {
  v: 1,
  codeId: "c1",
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

test("a code in KV redirects at the edge and queues a scan", async () => {
  const s = setup({ "code:menu-2026": record });
  const res = await handleRequest(new Request("https://qr.test/qr/menu-2026"), s.env, s.ctx);
  await Promise.all(s.waits);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://example.com/menu");
  assert.equal(s.sent.length, 1);
  assert.equal(s.originCalls.length, 0);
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
  const res = await handleRequest(new Request("https://qr.test/qr/menu-2026"), s.env, s.ctx);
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
