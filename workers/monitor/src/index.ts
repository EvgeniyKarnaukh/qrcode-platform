/**
 * Uptime monitor Worker (docs/runbook.md). A Cron Trigger runs `runChecks` every 5 minutes.
 * Each check retries 3 times, 20 s apart, so one slow answer never wakes anyone. The result is
 * kept in KV; an email goes out only when the state changes (DOWN after up, RECOVERED after down).
 * `GET /status` shows when it last ran, so the GitHub monitor can notice if this Worker stops.
 */

export interface Env {
  STATE: KVNamespace;
  SITE_URL: string;
  SHORT_URL: string;
  CANARY_SLUG?: string;
  CANARY_LOCATION?: string;
  RESEND_API_KEY?: string;
  OPS_ALERT_EMAIL?: string;
  ALERT_FROM?: string;
  /** Tests only. */
  ATTEMPTS?: string;
  PAUSE_MS?: string;
}

export interface MonitorState {
  status: "up" | "down";
  /** When the current status began (ISO). */
  since: string;
  /** When the last run finished (ISO). */
  lastRun: string;
  /** Names of the failing checks while down. */
  failing: string[];
}

export interface Check {
  name: string;
  /** Returns null when fine, otherwise what is wrong. */
  run: () => Promise<string | null>;
}

const STATE_KEY = "state";
const USER_AGENT = "LifetimeQRCode-Monitor/1 (+uptime check; not counted)";

function trim(url: string): string {
  return url.replace(/\/+$/, "");
}

function get(url: string): Promise<Response> {
  return fetch(url, {
    redirect: "manual",
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(15_000),
  });
}

async function healthJson(url: string): Promise<string | null> {
  const res = await get(url);
  const body = (await res.json().catch(() => null)) as { ok?: boolean } | null;
  return res.status === 200 && body?.ok ? null : `HTTP ${res.status} ${JSON.stringify(body)}`;
}

/** The redirect Worker sends `new URL(destination).toString()`, so compare normalised forms. */
export function sameUrl(a: string | null, b: string): boolean {
  if (a === null) return false;
  try {
    return new URL(a).toString() === new URL(b).toString();
  } catch {
    return a === b;
  }
}

export function buildChecks(env: Env): Check[] {
  const site = trim(env.SITE_URL);
  const short = trim(env.SHORT_URL);
  const status = (url: string, want: number) => async () => {
    const res = await get(url);
    // Free the connection: a Worker may hold only 6 open at once.
    await res.body?.cancel();
    return res.status === want ? null : `HTTP ${res.status}`;
  };
  const checks: Check[] = [
    { name: "Site home page", run: status(`${site}/`, 200) },
    { name: "Buy page", run: status(`${site}/create`, 200) },
    { name: "Site health (database, edge queue, nightly reconcile)", run: () => healthJson(`${site}/api/health`) },
    { name: "Redirect Worker health (ltqr.net)", run: () => healthJson(`${short}/__health`) },
  ];
  const slug = env.CANARY_SLUG;
  const location = env.CANARY_LOCATION;
  if (slug && location) {
    // The slug stays out of the name: names are shown on the public /status.
    checks.push({
      name: "Canary code redirects",
      run: async () => {
        const res = await get(`${short}/${slug}`);
        await res.body?.cancel();
        const to = res.headers.get("location");
        return res.status === 302 && sameUrl(to, location) ? null : `HTTP ${res.status}, Location ${to}`;
      },
    });
  }
  return checks;
}

export async function withRetries(check: Check, attempts: number, pauseMs: number): Promise<string | null> {
  let last = "";
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const problem = await check.run();
      if (!problem) return null;
      last = problem;
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
    if (attempt < attempts) await new Promise((r) => setTimeout(r, pauseMs));
  }
  return last;
}

export type Alert = { subject: string; text: string } | null;

/** Heartbeat for `GET /status`: refresh `lastRun` at most this often when nothing changes. */
export const HEARTBEAT_MS = 15 * 60_000;

/**
 * Pure: the next state, the email to send, and whether KV must be written. Emails go out when
 * up/down changes, and while down when the set of failing checks changes. KV is written only on
 * such a change or when the stored heartbeat is old: the free plan's 1,000 KV writes a day are
 * shared with edge sync (ADR 0006), so this Worker stays near 100 a day.
 */
export function decide(
  previous: MonitorState | null,
  results: readonly { name: string; problem: string | null }[],
  now: string,
): { state: MonitorState; alert: Alert; write: boolean } {
  const failures = results.filter((r) => r.problem);
  const status = failures.length > 0 ? "down" : "up";
  const failing = failures.map((f) => f.name);
  const statusChanged = (previous?.status ?? "up") !== status;
  const failingChanged = status === "down" && !statusChanged && previous?.failing.join("\n") !== failing.join("\n");
  const state: MonitorState = {
    status,
    since: statusChanged || !previous ? now : previous.since,
    lastRun: now,
    failing,
  };
  const stale = !previous || Date.parse(now) - Date.parse(previous.lastRun) >= HEARTBEAT_MS;
  const write = statusChanged || failingChanged || stale;
  const lines = failures.map((f) => `- ${f.name}: ${f.problem}`).join("\n");
  if (statusChanged && status === "down") {
    return { state, write, alert: { subject: `DOWN: ${failing.join(", ")}`, text: lines } };
  }
  if (failingChanged) {
    return {
      state,
      write,
      alert: { subject: `STILL DOWN, now failing: ${failing.join(", ")}`, text: `Down since ${state.since}.\n${lines}` },
    };
  }
  if (statusChanged) {
    return {
      state,
      write,
      alert: {
        subject: "RECOVERED: all checks pass",
        text: `Down since ${previous?.since ?? "unknown"}.\n` + results.map((r) => `- ${r.name}: ok`).join("\n"),
      },
    };
  }
  return { state, write, alert: null };
}

async function idempotencyKey(state: MonitorState): Promise<string> {
  const raw = `${state.status}|${state.since}|${state.failing.join("|")}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return `monitor-${[...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

async function sendEmail(env: Env, alert: NonNullable<Alert>, key: string): Promise<void> {
  if (!env.RESEND_API_KEY || !env.OPS_ALERT_EMAIL) {
    console.error(`alert not emailed (RESEND_API_KEY or OPS_ALERT_EMAIL missing): ${alert.subject}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      // A retry after a timeout must not send the same alert twice.
      "Idempotency-Key": key,
    },
    body: JSON.stringify({
      from: env.ALERT_FROM || "Lifetime QR alerts <alerts@lifetimeqrcode.com>",
      to: env.OPS_ALERT_EMAIL.split(",").map((s) => s.trim()),
      subject: `[lifetimeqrcode] ${alert.subject}`,
      text:
        `${alert.text}\n\nSent by the Cloudflare monitor (every 5 minutes).` +
        "\nRunbook: https://github.com/EvgeniyKarnaukh/qrcode-platform/blob/main/docs/runbook.md",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`alert email failed: HTTP ${res.status}`);
}

async function readState(env: Env): Promise<MonitorState | null> {
  return (await env.STATE.get<MonitorState>(STATE_KEY, "json")) ?? null;
}

export async function runChecks(env: Env, now: () => Date = () => new Date()): Promise<MonitorState> {
  const attempts = Number(env.ATTEMPTS ?? 3);
  const pauseMs = Number(env.PAUSE_MS ?? 20_000);
  const results = await Promise.all(
    buildChecks(env).map(async (check) => ({ name: check.name, problem: await withRetries(check, attempts, pauseMs) })),
  );
  for (const r of results) console.log(`${r.problem ? "FAIL" : "ok  "} ${r.name}${r.problem ? `: ${r.problem}` : ""}`);

  const previous = await readState(env);
  const { state, alert, write } = decide(previous, results, now().toISOString());
  if (!write) return state;
  try {
    // State first: if KV refuses (daily quota), send nothing rather than the same email every run.
    await env.STATE.put(STATE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("monitor state not saved; alert skipped", alert?.subject, error);
    return state;
  }
  if (alert) {
    try {
      await sendEmail(env, alert, await idempotencyKey(state));
    } catch (error) {
      // Put the old status back so the next run tries the email again (same idempotency key).
      console.error(error);
      const old: MonitorState = previous ?? { status: "up", since: state.lastRun, lastRun: state.lastRun, failing: [] };
      await env.STATE.put(STATE_KEY, JSON.stringify({ ...old, lastRun: state.lastRun })).catch(console.error);
    }
  }
  return state;
}

export default {
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runChecks(env));
  },

  /** Public, read-only: no secrets, only the status and when it last ran. */
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method !== "GET" || url.pathname !== "/status") return new Response("Not found", { status: 404 });
    const state = await readState(env);
    return Response.json(state ?? { status: "unknown", lastRun: null }, {
      headers: { "Cache-Control": "no-store" },
    });
  },
} satisfies ExportedHandler<Env>;
