import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { scanEventFrom } from "@/modules/analytics";
import { recordScans } from "@/modules/analytics/server";
import { getCodeBySlug, toRedirectRecord } from "@/modules/codes/server";
import { resolveRedirect } from "@/modules/redirect";
import { publishRedirectRecord } from "@/modules/redirect/server";

/**
 * Fallback for /qr/<slug>: the Cloudflare Worker sends KV misses here, and
 * previews use it directly. The decision itself is resolveRedirect (ADR 0003),
 * the same function the Worker runs.
 */
export async function GET(request: Request, { params }: RouteContext<"/qr/[slug]">) {
  const slug = (await params).slug.toLowerCase();
  if (!/^[a-z0-9-]{1,48}$/.test(slug)) return page(404, "QR code not found", "Check the link and try again.");

  let code;
  try {
    code = await getCodeBySlug(slug);
  } catch {
    code = null;
  }
  const record = code ? toRedirectRecord(code) : null;
  const decision = resolveRedirect(record);

  if (record) after(() => publishRedirectRecord(slug, record));

  switch (decision.kind) {
    case "redirect":
      // The Worker counts scans it answers itself; this route only sees KV misses and direct
      // visits, so counting here never doubles a scan. Runs after the response is sent.
      if (record) after(() => countScan(request, record.codeId, record.analytics !== false));
      return new Response(null, { status: 302, headers: { Location: decision.location, "Cache-Control": "no-store" } });
    case "unavailable":
      return page(
        410,
        "This QR code is paused",
        "For your safety this link is not opening right now. If you own this code, sign in to see why.",
      );
    case "content":
    case "not-found":
      return page(404, "QR code not found", "This code does not exist yet, or the link was typed with a mistake.");
  }
}

async function countScan(request: Request, codeId: string, analytics: boolean) {
  const event = scanEventFrom({
    codeId,
    analytics,
    method: request.method,
    userAgent: request.headers.get("user-agent"),
    country: request.headers.get("x-vercel-ip-country"),
    now: new Date(),
  });
  if (event) await recordScans([{ id: `app-${randomUUID()}`, ...event }]);
}

function page(status: number, title: string, text: string) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1rem;line-height:1.5;color:#141b2b;background:#fbfaf7"><h1>${title}</h1><p>${text}</p></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
