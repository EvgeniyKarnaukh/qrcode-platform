import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, runChecks, sameUrl, buildChecks, type Env, type MonitorState } from "./index.ts";

const ok = [
  { name: "Site home page", problem: null },
  { name: "Redirect Worker health (ltqr.net)", problem: null },
];
const bad = [
  { name: "Site home page", problem: null },
  { name: "Redirect Worker health (ltqr.net)", problem: "HTTP 500" },
];
const up: MonitorState = { status: "up", since: "2026-12-21T00:00:00.000Z", lastRun: "2026-12-21T09:55:00.000Z", failing: [] };

test("no email while nothing changes", () => {
  const { state, alert } = decide(up, ok, "2026-12-21T10:00:00.000Z");
  assert.equal(alert, null);
  assert.equal(state.since, up.since);
  assert.equal(state.lastRun, "2026-12-21T10:00:00.000Z");
});

test("DOWN email once, then quiet while still down", () => {
  const first = decide(up, bad, "2026-12-21T10:00:00.000Z");
  assert.match(first.alert!.subject, /^DOWN: Redirect Worker health/);
  assert.match(first.alert!.text, /HTTP 500/);
  assert.deepEqual(first.state.failing, ["Redirect Worker health (ltqr.net)"]);
  const second = decide(first.state, bad, "2026-12-21T10:05:00.000Z");
  assert.equal(second.alert, null);
  assert.equal(second.state.since, "2026-12-21T10:00:00.000Z");
});

test("RECOVERED email after down", () => {
  const down: MonitorState = { ...up, status: "down", since: "2026-12-21T10:00:00.000Z", failing: ["x"] };
  const { state, alert } = decide(down, ok, "2026-12-21T10:10:00.000Z");
  assert.match(alert!.subject, /^RECOVERED/);
  assert.match(alert!.text, /Down since 2026-12-21T10:00:00.000Z/);
  assert.equal(state.status, "up");
});

test("first run: email only if something is down", () => {
  assert.equal(decide(null, ok, "t").alert, null);
  assert.match(decide(null, bad, "t").alert!.subject, /^DOWN/);
});

test("canary check only with both slug and location; URLs compared normalised", () => {
  const env = { SITE_URL: "https://s.test/", SHORT_URL: "https://l.test" } as Env;
  assert.equal(buildChecks(env).length, 4);
  assert.equal(buildChecks({ ...env, CANARY_SLUG: "AB12", CANARY_LOCATION: "https://x.test" }).length, 5);
  assert.ok(sameUrl("https://x.test/", "https://x.test"));
  assert.ok(!sameUrl(null, "https://x.test"));
});

function memoryKv() {
  const data = new Map<string, string>();
  return {
    data,
    kv: {
      get: async (k: string) => (data.has(k) ? JSON.parse(data.get(k)!) : null),
      put: async (k: string, v: string) => void data.set(k, v),
    } as unknown as KVNamespace,
  };
}

test("a failing run stores DOWN and emails once through Resend", async () => {
  const { kv, data } = memoryKv();
  const sent: string[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (url === "https://api.resend.com/emails") {
      sent.push(JSON.parse(String(init!.body)).subject);
      return new Response("{}", { status: 200 });
    }
    if (url.endsWith("/__health")) return new Response("{}", { status: 503 });
    if (url.endsWith("/api/health")) return Response.json({ ok: true });
    return new Response("ok", { status: 200 });
  }) as typeof fetch;
  const env: Env = {
    STATE: kv,
    SITE_URL: "https://s.test",
    SHORT_URL: "https://l.test",
    RESEND_API_KEY: "re_x",
    OPS_ALERT_EMAIL: "ops@test",
    ATTEMPTS: "2",
    PAUSE_MS: "0",
  };
  const state = await runChecks(env, () => new Date("2026-12-21T10:00:00Z"));
  assert.equal(state.status, "down");
  assert.deepEqual(sent, ["[lifetimeqrcode] DOWN: Redirect Worker health (ltqr.net)"]);
  assert.equal(JSON.parse(data.get("state")!).status, "down");
  await runChecks(env, () => new Date("2026-12-21T10:05:00Z"));
  assert.equal(sent.length, 1);
});

test("if the alert email fails, the old status is kept so the next run retries", async () => {
  const { kv, data } = memoryKv();
  globalThis.fetch = (async (url: string) => {
    if (url === "https://api.resend.com/emails") return new Response("no", { status: 500 });
    return new Response("down", { status: 502 });
  }) as typeof fetch;
  const env: Env = {
    STATE: kv, SITE_URL: "https://s.test", SHORT_URL: "https://l.test",
    RESEND_API_KEY: "re_x", OPS_ALERT_EMAIL: "ops@test", ATTEMPTS: "1", PAUSE_MS: "0",
  };
  await runChecks(env, () => new Date("2026-12-21T10:00:00Z"));
  const stored = JSON.parse(data.get("state")!);
  assert.equal(stored.status, "up");
  assert.equal(stored.lastRun, "2026-12-21T10:00:00.000Z");
});
