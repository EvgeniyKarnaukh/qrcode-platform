import { scanEventFrom, type ScanEvent } from "../../../modules/analytics/index.ts";
import {
  EDGE_HEALTH_KEY,
  kvKeyForSlug,
  parseRedirectRecord,
  resolveRedirect,
  type RedirectRecord,
} from "../../../modules/redirect/index.ts";

/** Queue message body: a day, a country and a device class. No IP, no user agent (ADR 0008). */
export type ScanMessage = ScanEvent;

export interface Env {
  CODES: KVNamespace;
  SCANS: Queue<ScanMessage>;
  /** The Next.js app on Vercel; serves content pages and the KV-miss fallback. */
  ORIGIN_URL: string;
  /** Comma-separated short-link hosts that serve `/<slug>`, e.g. "ltqr.net". */
  SHORT_HOSTS?: string;
  /** Secret shared with the app's /api/cron/edge-sync (wrangler secret put CRON_SECRET). */
  CRON_SECRET?: string;
}

/**
 * `/qr/<slug>` on the main domain (old printed codes) and `/<slug>` on the
 * short domain ltqr.net (new codes). Both map to the same KV record.
 */
const QR_PATH = /^\/qr\/([a-z0-9-]{1,48})\/?$/;
const SHORT_PATH = /^\/([a-z0-9-]{1,48})\/?$/;

export async function handleRequest(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.toLowerCase();
  if (path === "/__health") return edgeHealth(env);
  // Root slugs only on the short domain, so site pages like /pricing are never treated as codes.
  const match = QR_PATH.exec(path) ?? (isShortHost(url.hostname, env) ? SHORT_PATH.exec(path) : null);
  if (request.method !== "GET" && request.method !== "HEAD") return passToOrigin(request, env);
  if (!match) return passToOrigin(request, env);

  let record: RedirectRecord | null = null;
  try {
    record = parseRedirectRecord(await env.CODES.get(kvKeyForSlug(match[1]), "json"));
  } catch {
    record = null;
  }

  // KV miss or unreadable record: the app reads Supabase and refills KV.
  if (!record) return passToOrigin(request, env, `/qr/${match[1]}`);

  const decision = resolveRedirect(record);
  switch (decision.kind) {
    case "redirect":
      ctx.waitUntil(recordScan(env, record, request));
      return new Response(null, {
        status: 302,
        headers: { Location: decision.location, "Cache-Control": "no-store" },
      });
    case "content":
      // "Save contact" (?download=vcf) on a hosted page is not a new scan (ADR 0012).
      if (!url.searchParams.has("download")) ctx.waitUntil(recordScan(env, record, request));
      return passToOrigin(request, env, `/qr/${match[1]}`);
    case "unavailable":
      return unavailablePage();
    case "not-found":
      return passToOrigin(request, env, `/qr/${match[1]}`);
  }
}

function isShortHost(hostname: string, env: Env): boolean {
  return (env.SHORT_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .includes(hostname.toLowerCase());
}

/**
 * Runs after the response is sent (waitUntil), so it never delays the redirect.
 * Bots, HEAD requests and codes with counting off send nothing.
 */
async function recordScan(env: Env, record: RedirectRecord, request: Request) {
  try {
    const cf = (request as Request & { cf?: { country?: string } }).cf;
    const event = scanEventFrom({
      codeId: record.codeId,
      analytics: record.analytics !== false,
      method: request.method,
      userAgent: request.headers.get("user-agent"),
      country: cf?.country,
      now: new Date(),
    });
    if (event) await env.SCANS.send(event);
  } catch {
    // A lost scan event must never affect the redirect itself.
  }
}

function passToOrigin(request: Request, env: Env, path?: string): Promise<Response> {
  const url = new URL(request.url);
  const target = new URL((path ?? url.pathname) + url.search, env.ORIGIN_URL);
  return fetch(new Request(target, request));
}

function unavailablePage(): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>QR code paused</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1rem;line-height:1.5"><h1>This QR code is paused</h1><p>For your safety this link is not opening right now. If you own this code, sign in to see why.</p></body></html>`;
  return new Response(html, {
    status: 410,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/**
 * For uptime monitors: proves DNS, the Worker and KV answer, without touching the app.
 * Also reports when the app's daily reconciliation last stamped KV.
 */
async function edgeHealth(env: Env): Promise<Response> {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  try {
    const stamp = (await env.CODES.get(EDGE_HEALTH_KEY, "json")) as { reconciledAt?: string } | null;
    return new Response(JSON.stringify({ ok: true, reconciledAt: stamp?.reconciledAt ?? null }), { headers });
  } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 503, headers });
  }
}

/** Cron schedules in wrangler.jsonc. Each calls the app, which owns Supabase and the KV write token. */
export const CRON_JOBS: Record<string, "retry" | "reconcile"> = {
  "*/10 * * * *": "retry",
  "47 3 * * *": "reconcile",
};

export async function handleScheduled(controller: { cron: string }, env: Env): Promise<void> {
  const job = CRON_JOBS[controller.cron];
  if (!job || !env.CRON_SECRET) {
    console.error(`[cron] skipped ${controller.cron}: ${job ? "CRON_SECRET not set" : "unknown schedule"}`);
    return;
  }
  const res = await fetch(new URL(`/api/cron/edge-sync?job=${job}`, env.ORIGIN_URL), {
    headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
  });
  // A thrown error marks the cron run as failed in Cloudflare's dashboard.
  if (!res.ok) throw new Error(`edge-sync ${job} answered HTTP ${res.status}`);
}

export default {
  fetch: handleRequest,
  scheduled: (controller, env, ctx) => ctx.waitUntil(handleScheduled(controller, env)),
} satisfies ExportedHandler<Env>;
