import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { scanEventFrom } from "@/modules/analytics";
import { recordScans } from "@/modules/analytics/server";
import { hostedContentFor } from "@/modules/codes";
import { getCodeBySlug, syncEdge, toRedirectRecord } from "@/modules/codes/server";
import { resolveLinkHost } from "@/modules/domains/server";
import { LINK_HOST_HEADER, opensOnHost, resolveRedirect } from "@/modules/redirect";
import { publishLinkHost } from "@/modules/redirect/server";
import { hostedPage, vcardFile } from "./hosted";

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
  } catch (error) {
    // An outage is not "this code does not exist": ask the phone to try again shortly.
    console.error(`[qr] ${slug}: database unavailable`, error);
    return page(503, "One moment, please", "This QR code works, but we could not open it this second. Please scan again.", {
      "Retry-After": "5",
    });
  }
  const record = code ? toRedirectRecord(code) : null;
  const decision = resolveRedirect(record);

  // Scanned on a customer's own domain (ADR 0015): the code must belong there.
  const host = request.headers.get(LINK_HOST_HEADER);
  if (host && record) {
    try {
      const domain = await resolveLinkHost(host);
      if (domain) after(() => publishLinkHost(host, domain.accountId));
      if (!opensOnHost(record, host, domain)) {
        return page(404, "QR code not found", "This code does not open on this address. Check the link and try again.");
      }
    } catch (error) {
      console.error(`[qr] ${slug} on ${host}: database unavailable`, error);
      return page(503, "One moment, please", "We could not open this QR code this second. Please scan again.", { "Retry-After": "5" });
    }
  }

  // The Worker sent this scan here because KV had no copy: refill it.
  if (code && record) after(() => syncEdge(code));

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
    case "content": {
      // Paid non-link codes (ADR 0012). The Worker already counted this scan before passing
      // it here, so this route never counts content scans (no double counts).
      const content = hostedContentFor(decision.record.contentType, decision.record.destination);
      if (!content) return page(410, "This QR code is not set up", "The owner has not finished this code yet.");
      if (content.type === "whatsapp" || content.type === "location") {
        return new Response(null, { status: 302, headers: { Location: content.href, "Cache-Control": "no-store" } });
      }
      if (content.type === "vcard" && new URL(request.url).searchParams.get("download") === "vcf") {
        return vcardFile(content.vcard, code?.name ?? null);
      }
      return hostedPage(content, slug, code?.name ?? null);
    }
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

function page(status: number, title: string, text: string, extraHeaders: Record<string, string> = {}) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1rem;line-height:1.5;color:#141b2b;background:#fbfaf7"><h1>${title}</h1><p>${text}</p></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders },
  });
}
