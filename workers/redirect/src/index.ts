import {
  kvKeyForSlug,
  parseRedirectRecord,
  resolveRedirect,
  type RedirectRecord,
} from "../../../modules/redirect/index.ts";

export interface ScanMessage {
  codeId: string;
  ownerId: string;
  scannedAt: string;
  country: string | null;
  userAgent: string;
}

export interface Env {
  CODES: KVNamespace;
  SCANS: Queue<ScanMessage>;
  /** The Next.js app on Vercel; serves content pages and the KV-miss fallback. */
  ORIGIN_URL: string;
}

const SLUG_PATH = /^\/qr\/([a-z0-9-]{1,48})\/?$/;

export async function handleRequest(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  const match = SLUG_PATH.exec(url.pathname.toLowerCase());
  if (request.method !== "GET" && request.method !== "HEAD") return passToOrigin(request, env);
  if (!match) return passToOrigin(request, env);

  let record: RedirectRecord | null = null;
  try {
    record = parseRedirectRecord(await env.CODES.get(kvKeyForSlug(match[1]), "json"));
  } catch {
    record = null;
  }

  // KV miss or unreadable record: the app reads Supabase and refills KV.
  if (!record) return passToOrigin(request, env);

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
      return passToOrigin(request, env);
    case "unavailable":
      return unavailablePage();
    case "not-found":
      return passToOrigin(request, env);
  }
}

async function recordScan(env: Env, record: RedirectRecord, request: Request) {
  try {
    const cf = (request as Request & { cf?: { country?: string } }).cf;
    await env.SCANS.send({
      codeId: record.codeId,
      ownerId: record.ownerId,
      scannedAt: new Date().toISOString(),
      country: cf?.country ?? null,
      userAgent: request.headers.get("user-agent") ?? "",
    });
  } catch {
    // A lost scan event must never affect the redirect itself.
  }
}

function passToOrigin(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, env.ORIGIN_URL);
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
