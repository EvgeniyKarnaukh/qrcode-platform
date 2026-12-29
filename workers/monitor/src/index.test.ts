import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, runChecks, codeOpens, buildChecks, type Env, type MonitorState } from "./index.ts";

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

test("while down, a change in which checks fail is emailed", () => {
  const down: MonitorState = { ...up, status: "down", since: "2026-12-21T10:00:00.000Z", lastRun: "2026-12-21T10:00:00.000Z", failing: ["Redirect Worker health (ltqr.net)"] };
  const more = [...bad.slice(0, 1).map((r) => ({ ...r, problem: "HTTP 503" })), bad[1]];
  const { alert, write } = decide(down, more, "2026-12-21T10:05:00.000Z");
  assert.match(alert!.subject, /^STILL DOWN, now failing: Site home page, Redirect Worker health/);
  assert.equal(write, true);
});

test("KV is written only on a change or a 15-minute heartbeat", () => {
  assert.equal(decide(up, ok, "2026-12-21T10:00:00.000Z").write, false);
  assert.equal(decide(up, ok, "2026-12-21T10:10:00.000Z").write, true);
  assert.equal(decide(up, bad, "2026-12-21T09:56:00.000Z").write, true);
  assert.equal(decide(null, ok, "2026-12-21T10:00:00.000Z").write, true);
});

test("first run: email only if something is down", () => {
  assert.equal(decide(null, ok, "2026-12-21T10:00:00.000Z").alert, null);
  assert.match(decide(null, bad, "2026-12-21T10:00:00.000Z").alert!.subject, /^DOWN/);
});

test("canary check only with a slug; any destination is fine, a stopped or missing code is not", () => {
  const env = { SITE_URL: "https://s.test/", SHORT_URL: "https://l.test" } as Env;
  assert.equal(buildChecks(env).length, 4);
  assert.equal(buildChecks({ ...env, CANARY_SLUG: "AB12" }).length, 5);
  assert.ok(codeOpens(302, "https://x.test/"));
  assert.ok(codeOpens(302, "https://changed-by-owner.test/page"));
  assert.ok(codeOpens(200, null), "a hosted page");
  assert.ok(!codeOpens(302, null));
  assert.ok(!codeOpens(302, "/login"));
  for (const status of [403, 404, 410, 500, 503]) assert.ok(!codeOpens(status, null));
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
  const keys: (string | null)[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (url === "https://api.resend.com/emails") {
      sent.push(JSON.parse(String(init!.body)).subject);
      keys.push(new Headers(init!.headers).get("Idempotency-Key"));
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
  assert.match(keys[0]!, /^monitor-[0-9a-f]{64}$/);
  await runChecks(env, () => new Date("2026-12-21T10:05:00Z"));
  assert.equal(sent.length, 1);
  assert.equal(JSON.parse(data.get("state")!).lastRun, "2026-12-21T10:00:00.000Z", "no KV write without a change");
});

test("if KV refuses the write, no email is sent (no repeat emails on quota)", async () => {
  const sent: string[] = [];
  globalThis.fetch = (async (url: string) => {
    if (url === "https://api.resend.com/emails") {
      sent.push(url);
      return new Response("{}", { status: 200 });
    }
    return new Response("down", { status: 502 });
  }) as typeof fetch;
  const kv = {
    get: async () => null,
    put: async () => {
      throw new Error("KV put() limit exceeded for the day.");
    },
  } as unknown as KVNamespace;
  const env: Env = {
    STATE: kv, SITE_URL: "https://s.test", SHORT_URL: "https://l.test",
    RESEND_API_KEY: "re_x", OPS_ALERT_EMAIL: "ops@test", ATTEMPTS: "1", PAUSE_MS: "0",
  };
  await runChecks(env, () => new Date("2026-12-21T10:00:00Z"));
  assert.deepEqual(sent, []);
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
