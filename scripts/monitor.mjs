#!/usr/bin/env node
/**
 * Outside-in uptime check (docs/runbook.md). Run by .github/workflows/monitor.yml every 10
 * minutes; a failed run makes GitHub email the repository owner, and with RESEND_API_KEY and
 * OPS_ALERT_EMAIL set it also sends our own alert. No dependencies, Node 22.
 *
 * Each check retries 3 times, 20 s apart, so one slow answer never wakes anyone.
 * Env: SITE_URL (default https://lifetimeqrcode.com), SHORT_URL (default https://ltqr.net),
 * MONITOR_CANARY_SLUG (optional: a real code that must open; where it leads does not matter),
 * MONITOR_WORKER_URL (optional: the Cloudflare monitor Worker, checked for a recent run).
 */
const SITE = (process.env.SITE_URL || "https://lifetimeqrcode.com").replace(/\/+$/, "");
const SHORT = (process.env.SHORT_URL || "https://ltqr.net").replace(/\/+$/, "");
const SLUG = process.env.MONITOR_CANARY_SLUG || "";
const ATTEMPTS = Number(process.env.MONITOR_ATTEMPTS || 3);
const PAUSE_MS = Number(process.env.MONITOR_PAUSE_MS || 20_000);

const checks = [
  {
    name: "Site home page",
    run: async () => expectStatus(await get(`${SITE}/`), 200),
  },
  {
    name: "Buy page",
    run: async () => expectStatus(await get(`${SITE}/create`), 200),
  },
  {
    name: "Site health (database, edge queue, nightly reconcile)",
    run: async () => {
      const res = await get(`${SITE}/api/health`);
      const body = await res.json().catch(() => null);
      if (res.status !== 200 || !body?.ok) return `HTTP ${res.status} ${JSON.stringify(body)}`;
      return null;
    },
  },
  {
    name: "Redirect Worker health (ltqr.net)",
    run: async () => {
      const res = await get(`${SHORT}/__health`);
      const body = await res.json().catch(() => null);
      return res.status === 200 && body?.ok ? null : `HTTP ${res.status} ${JSON.stringify(body)}`;
    },
  },
];

// The Cloudflare monitor Worker (workers/monitor) runs every 5 minutes and refreshes its
// heartbeat every 15; warn if it stopped.
const MONITOR_WORKER_URL = (process.env.MONITOR_WORKER_URL || "").replace(/\/+$/, "");
if (MONITOR_WORKER_URL) {
  checks.push({
    name: "Cloudflare monitor Worker ran in the last 30 minutes",
    run: async () => {
      const res = await get(`${MONITOR_WORKER_URL}/status`);
      const body = await res.json().catch(() => null);
      const age = body?.lastRun ? Date.now() - Date.parse(body.lastRun) : Infinity;
      return res.status === 200 && age < 30 * 60_000 ? null : `HTTP ${res.status}, last run ${body?.lastRun ?? "never"}`;
    },
  });
}

if (SLUG) {
  checks.push({
    name: `Canary code ${SHORT}/${SLUG} opens`,
    run: async () => {
      const res = await get(`${SHORT}/${SLUG}`);
      const location = res.headers.get("location");
      return codeOpens(res.status, location) ? null : `HTTP ${res.status}, Location ${location}`;
    },
  });
}

/**
 * A code works when it redirects to a web address or shows its hosted page. Its owner may change
 * the link at any time, so the address itself is never compared (same rule in workers/monitor).
 */
function codeOpens(status, location) {
  return status === 200 || (status === 302 && /^https?:\/\//i.test(location ?? ""));
}

function get(url) {
  return fetch(url, {
    redirect: "manual",
    headers: { "User-Agent": "LifetimeQRCode-Monitor/1 (+uptime check; not counted)" },
    signal: AbortSignal.timeout(15_000),
  });
}

function expectStatus(res, status) {
  return res.status === status ? null : `HTTP ${res.status}`;
}

async function withRetries(check) {
  let last = "";
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const problem = await check.run();
      if (!problem) return null;
      last = problem;
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
    if (attempt < ATTEMPTS) await new Promise((r) => setTimeout(r, PAUSE_MS));
  }
  return last;
}

/** Our email, only when the state changes (DOWN after a passing run, RECOVERED after a failing one). */
async function email(subject, text) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.OPS_ALERT_EMAIL;
  if (!key || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.OPS_ALERT_FROM || "Lifetime QR alerts <alerts@lifetimeqrcode.com>",
        to: to.split(",").map((s) => s.trim()),
        subject: `[lifetimeqrcode] ${subject}`,
        text: `${text}\n\nRunbook: https://github.com/EvgeniyKarnaukh/qrcode-platform/blob/main/docs/runbook.md`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`alert email failed: HTTP ${res.status}`);
  } catch (error) {
    console.error("alert email failed", error);
  }
}

/** Conclusion of the previous scheduled run ("success", "failure", or "" when unknown). */
const previous = process.env.PREVIOUS_CONCLUSION || "";

const results = await Promise.all(checks.map(async (check) => ({ name: check.name, problem: await withRetries(check) })));
for (const r of results) console.log(`${r.problem ? "FAIL" : "ok  "} ${r.name}${r.problem ? `: ${r.problem}` : ""}`);
const failures = results.filter((r) => r.problem);
if (failures.length > 0) {
  if (previous !== "failure") {
    await email(`DOWN: ${failures.map((f) => f.name).join(", ")}`, failures.map((f) => `- ${f.name}: ${f.problem}`).join("\n"));
  }
  process.exit(1);
}
if (previous === "failure") await email("RECOVERED: all checks pass", results.map((r) => `- ${r.name}: ok`).join("\n"));
