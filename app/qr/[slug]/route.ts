import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { scanEventFrom } from "@/modules/analytics";
import { recordScans } from "@/modules/analytics/server";
import { hostedContentFor } from "@/modules/codes";
import { getCodeBySlug, syncEdge, toRedirectRecord } from "@/modules/codes/server";
import { resolveLinkHost } from "@/modules/domains/server";
import { localeFromAcceptLanguage } from "@/modules/i18n";
import { LINK_HOST_HEADER, opensOnHost, resolveRedirect, scanPage } from "@/modules/redirect";
import { publishLinkHost } from "@/modules/redirect/server";
import hostedMessages from "@/messages/hosted";
import scanPages from "@/messages/scan-pages/all";
import { hostedPage, vcardFile } from "./hosted";

/**
 * Fallback for /qr/<slug>: the Cloudflare Worker sends KV misses here, and
 * previews use it directly. The decision itself is resolveRedirect (ADR 0003),
 * the same function the Worker runs.
 */
export async function GET(request: Request, { params }: RouteContext<"/qr/[slug]">) {
  const slug = (await params).slug.toLowerCase();
  const lang = localeFromAcceptLanguage(request.headers.get("accept-language"));
  const t = scanPages[lang];
  if (!/^[a-z0-9-]{1,48}$/.test(slug)) return scanPage(404, lang, t.notFound);

  let code;
  try {
    code = await getCodeBySlug(slug);
  } catch (error) {
    // An outage is not "this code does not exist": ask the phone to try again shortly.
    console.error(`[qr] ${slug}: database unavailable`, error);
    return scanPage(503, lang, t.tryAgain, { "Retry-After": "5" });
  }
  const record = code ? toRedirectRecord(code) : null;
  const decision = resolveRedirect(record);

  // Scanned on a customer's own domain (ADR 0015): the code must belong there.
  const host = request.headers.get(LINK_HOST_HEADER);
  if (host && record) {
    try {
      const domain = await resolveLinkHost(host);
      if (domain) after(() => publishLinkHost(host, domain.accountId));
      if (!opensOnHost(record, host, domain)) return scanPage(404, lang, t.wrongAddress);
    } catch (error) {
      console.error(`[qr] ${slug} on ${host}: database unavailable`, error);
      return scanPage(503, lang, t.tryAgain, { "Retry-After": "5" });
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
      return scanPage(410, lang, t.paused);
    case "content": {
      // Paid non-link codes (ADR 0012). The Worker already counted this scan before passing
      // it here, so this route never counts content scans (no double counts).
      const content = hostedContentFor(decision.record.contentType, decision.record.destination);
      if (!content) return scanPage(410, lang, t.notSetUp);
      if (content.type === "whatsapp" || content.type === "location") {
        return new Response(null, { status: 302, headers: { Location: content.href, "Cache-Control": "no-store" } });
      }
      if (content.type === "vcard" && new URL(request.url).searchParams.get("download") === "vcf") {
        return vcardFile(content.vcard, code?.name ?? null);
      }
      return hostedPage(content, slug, code?.name ?? null, lang, await hostedMessages.load(lang));
    }
    case "not-found":
      return scanPage(404, lang, t.notFound);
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
