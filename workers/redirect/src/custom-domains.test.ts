import { test } from "node:test";
import assert from "node:assert/strict";
import { handleRequest, type Env, type ScanMessage } from "./index.ts";

/** Customers' own domains (ADR 0015). ADR 0003 tests stay in index.test.ts, unchanged. */
const record = {
  v: 1,
  codeId: "6f1c2a8e-3b4d-4c5e-9f60-718293a4b5c6",
  ownerId: "brand",
  status: "active",
  contentType: "url",
  destination: "https://example.com/menu",
  updatedAt: "2026-12-23T00:00:00.000Z",
};
const domain = { v: 1, accountId: "brand" };

function setup(kv: Record<string, unknown>, vars: Partial<Env> = {}) {
  const sent: ScanMessage[] = [];
  const waits: Promise<unknown>[] = [];
  const origin: { url: string; host: string | null }[] = [];
  globalThis.fetch = (async (input: Request) => {
    origin.push({ url: input.url, host: input.headers.get("x-ltqr-link-host") });
    return new Response("origin");
  }) as typeof fetch;
  const env = {
    CODES: {
      get: async (key: string) => {
        if (kv[key] === "down") throw new Error("kv down");
        return kv[key] ?? null;
      },
    },
    SCANS: { send: async (m: ScanMessage) => void sent.push(m) },
    ORIGIN_URL: "https://lifetimeqrcode.com",
    SHORT_HOSTS: "ltqr.net",
    CUSTOM_DOMAINS: "on",
    ...vars,
  } as unknown as Env;
  const ctx = { waitUntil: (p: Promise<unknown>) => void waits.push(p) } as unknown as ExecutionContext;
  const get = (url: string, init: RequestInit = {}) => handleRequest(new Request(url, init), env, ctx);
  return { get, sent, waits, origin };
}

test("a code opens on its owner's domain, in upper case too, and is counted", async () => {
  const s = setup({ "code:menu-1": record, "host:go.brand.com": domain });
  const res = await s.get("HTTPS://GO.BRAND.COM/MENU-1", { headers: { "user-agent": "Mozilla/5.0 (iPhone) Safari" } });
  await Promise.all(s.waits);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://example.com/menu");
  assert.equal(s.sent.length, 1);
  assert.equal(s.origin.length, 0);
});

test("an archived code opens there as well", async () => {
  const s = setup({ "code:menu-1": { ...record, status: "archived" }, "host:go.brand.com": domain });
  assert.equal((await s.get("https://go.brand.com/menu-1")).status, 302);
});

test("a code moved to another account keeps its printed domain", async () => {
  const s = setup({ "code:menu-1": { ...record, ownerId: "client", hosts: ["go.brand.com"] }, "host:go.brand.com": domain });
  assert.equal((await s.get("https://go.brand.com/menu-1")).status, 302);
});

test("a stranger's code never redirects from the Worker: the app decides", async () => {
  for (const path of ["/menu-1", "/qr/menu-1"]) {
    const s = setup({ "code:menu-1": { ...record, ownerId: "stranger" }, "host:go.brand.com": domain });
    const res = await s.get(`https://go.brand.com${path}`);
    assert.equal(res.headers.get("location"), null);
    assert.deepEqual(s.origin, [{ url: "https://lifetimeqrcode.com/qr/menu-1", host: "go.brand.com" }]);
  }
});

test("a missing or unreadable KV record goes to the app with the domain", async () => {
  for (const kv of [{ "host:go.brand.com": domain }, { "code:menu-1": record }, { "code:menu-1": record, "host:go.brand.com": "down" }]) {
    const s = setup(kv);
    await s.get("https://go.brand.com/menu-1");
    assert.deepEqual(s.origin, [{ url: "https://lifetimeqrcode.com/qr/menu-1", host: "go.brand.com" }]);
  }
});

test("a customer domain never shows our website", async () => {
  const s = setup({ "host:go.brand.com": domain });
  for (const path of ["/", "/help/start", "/favicon.ico"]) assert.equal((await s.get(`https://go.brand.com${path}`)).status, 404, path);
  assert.equal((await s.get("https://go.brand.com/menu-1", { method: "POST" })).status, 404);
  assert.equal(s.origin.length, 0);
});

test("the domain check answers on a customer domain", async () => {
  const s = setup({});
  assert.equal((await s.get("https://go.brand.com/__health")).status, 200);
});

test("ltqr.net is the same with own domains on, and opens codes that use one", async () => {
  const s = setup({ "code:menu-1": { ...record, hosts: ["go.brand.com"] } });
  assert.equal((await s.get("https://ltqr.net/menu-1")).status, 302);
  await s.get("https://ltqr.net/favicon.ico");
  assert.deepEqual(s.origin, [{ url: "https://lifetimeqrcode.com/favicon.ico", host: null }]);
});

test("a visitor cannot claim a customer domain with a header", async () => {
  const s = setup({});
  await s.get("https://ltqr.net/menu-1", { headers: { "x-ltqr-link-host": "go.brand.com" } });
  assert.deepEqual(s.origin, [{ url: "https://lifetimeqrcode.com/qr/menu-1", host: null }]);
});

test("switched off, an unknown host behaves as before", async () => {
  const s = setup({ "code:menu-1": record }, { CUSTOM_DOMAINS: undefined });
  await s.get("https://go.brand.com/menu-1");
  assert.deepEqual(s.origin, [{ url: "https://lifetimeqrcode.com/menu-1", host: null }]);
});

test("other names in our zone go on to their own server, untouched", async () => {
  for (const path of ["/", "/menu-1", "/__health"]) {
    const s = setup({ "code:menu-1": record, "host:www.ltqr.net": domain });
    await s.get(`https://www.ltqr.net${path}`);
    assert.deepEqual(s.origin, [{ url: `https://www.ltqr.net${path}`, host: null }], path);
  }
});

test("the names customers point to have no server, so the Worker answers", async () => {
  for (const host of ["customers.ltqr.net", "abc.customers.ltqr.net"]) {
    const s = setup({});
    assert.equal((await s.get(`https://${host}/`)).status, 404);
    assert.equal(s.origin.length, 0);
  }
});
