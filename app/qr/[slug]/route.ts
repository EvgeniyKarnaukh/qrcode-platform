import { randomUUID,createHash } from "node:crypto";
import { after } from "next/server";
import { scanEventFrom } from "@/modules/analytics";
import { recordScans } from "@/modules/analytics/server";
import { hostedContentFor } from "@/modules/codes";
import { getCodeBySlug, syncEdge, toRedirectRecord } from "@/modules/codes/server";
import { resolveLinkHost } from "@/modules/domains/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { localeFromAcceptLanguage } from "@/modules/i18n";
import { LINK_HOST_HEADER, opensOnHost, resolveRedirect, scanPage } from "@/modules/redirect";
import { publishLinkHost } from "@/modules/redirect/server";
import { parsePage, renderPage,formScript,endedNewsLink } from "@/modules/pages";
import { getPage, pageOrigin,publicForm,publicBooking,publicPayment } from "@/modules/pages/server";
import pageMessages from "@/messages/page";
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
      if (decision.record.contentType === "page" && code) {
        try {
          const [content, messages, branded, form, booking,payment] = await Promise.all([
            // A slow or failed read never turns the code off (ADR 0003, README rule 1): show the name on the plain drawing.
            withPageDeadline(getPage(code.id, code.name ?? code.slug)).catch(() => parsePage(null, code.name ?? code.slug)),
            pageMessages.load(lang),
            showsOurName(code.ownerId),
            withPageDeadline(publicForm(code)).catch(()=>null),
            withPageDeadline(publicBooking(code)).catch(()=>null),
            withPageDeadline(publicPayment(code)).catch(()=>null),
          ]);
          const now=new Date(),ended=endedNewsLink(content,code.destination,now);
          if(ended)return new Response(null,{status:302,headers:{Location:ended,"Cache-Control":"no-store"}});
          const origin = pageOrigin();
          const { html } = renderPage({ content, messages, lang, slug, now, origin, branded, form, booking,payment });
          return new Response(html, { headers: {
            "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex",
            "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; script-src ${form?"'sha256-"+createHash("sha256").update(formScript).digest("base64")+"'":"'none'"}; img-src ${origin}; connect-src ${origin}; form-action ${origin}; base-uri 'none'; frame-ancestors 'none'`,
          } });
        } catch {
          return scanPage(503, lang, t.tryAgain, { "Retry-After": "5" });
        }
      }
      const content = hostedContentFor(decision.record.contentType, decision.record.destination);
      if (!content) return scanPage(410, lang, t.notSetUp);
      if (content.type === "whatsapp" || content.type === "location") {
        return new Response(null, { status: 302, headers: { Location: content.href, "Cache-Control": "no-store" } });
      }
      if (content.type === "vcard" && new URL(request.url).searchParams.get("download") === "vcf") {
        return vcardFile(content.vcard, code?.name ?? null);
      }
      const [messages, branded] = await Promise.all([hostedMessages.load(lang), showsOurName(code?.ownerId ?? null)]);
      return hostedPage(content, slug, code?.name ?? null, lang, messages, branded);
    }
    case "not-found":
      return scanPage(404, lang, t.notFound);
  }
}

/**
 * Our name at the foot of a hosted page: hidden while the owner's plan includes white label.
 * Only the name depends on the plan, never the page (ADR 0003): a slow or failed read must
 * not hold up a scan, and then the name is left out, so an agency's client never sees it.
 */
async function showsOurName(ownerId: string | null): Promise<boolean> {
  if (!ownerId) return true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      getEntitlements(ownerId).then((entitlements) => !can(entitlements, "white_label")),
      new Promise<boolean>((resolve) => { timer = setTimeout(() => resolve(false), 1500); }),
    ]);
  } catch (error) {
    console.error("[qr] plan of the code's owner unavailable, page shown without our name", error);
    return false;
  } finally {
    clearTimeout(timer);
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

async function withPageDeadline<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([promise, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Page read timed out")), 1500);
    })]);
  } finally { clearTimeout(timer); }
}
