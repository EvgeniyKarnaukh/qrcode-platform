import { scanEventFrom, type ScanEvent } from "../../../modules/analytics/index.ts";
import {
  kvKeyForSlug,
  parseRedirectRecord,
  resolveRedirect,
  type RedirectRecord,
} from "../../../modules/redirect/index.ts";

/** Queue message body: a day, a country and a device class. No IP, no user agent (ADR 0006). */
export type ScanMessage = ScanEvent;

export interface Env {
  CODES: KVNamespace;
  SCANS: Queue<ScanMessage>;
  /** The Next.js app on Vercel; serves content pages and the KV-miss fallback. */
  ORIGIN_URL: string;
  /** Comma-separated short-link hosts that serve `/<slug>`, e.g. "ltqr.net". */
  SHORT_HOSTS?: string;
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
      ctx.waitUntil(recordScan(env, record, request));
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

export default {
  fetch: handleRequest,
} satisfies ExportedHandler<Env>;
