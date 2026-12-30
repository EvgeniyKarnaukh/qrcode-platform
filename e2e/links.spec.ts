import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { singlePrice } from "../app/_lib/price";
import { LOCALES, formatPrice, href, splitLocale, type Locale } from "@/modules/i18n";
import { SKUS, pricePerCode, packSavingPercent } from "@/modules/billing";
import { SUBSCRIPTIONS, PARTNER_MONTHLY } from "../app/[lang]/pricing/plans";

const canonicalOrigin = "https://lifetimeqrcode.com";
const allLocales = ["en", "de", "fr", "es", "it", "pt", "nl", "pl", "uk", "tr"];
const assetPaths = new Set(["/licenses.txt", "/api/v1/openapi.json"]);
const privatePaths = new Set(["/dashboard", "/dashboard/bulk", "/dashboard/receipts"]);
const redirects = new Set([301, 302, 303, 307, 308]);

type Alternative = { lang: string; url: string };
type DocumentInfo = {
  title: string; description: string; canonical: string[]; alternates: Alternative[];
  lang: string; robots: string; links: string[]; ids: string[]; text: string; refresh: string | null;
};

const absolute = (path: string) => new URL(path, canonicalOrigin).href;
const normalizedText = (text: string) => text.replace(/\s+/gu, " ").trim();
// The bare origin and origin with "/" are the same absolute URL.
const canonicalHref = (url: string) => new URL(url).href;

function alternatives(path: string) {
  return Object.fromEntries([...LOCALES.map(lang => [lang, absolute(href(lang, path))]), ["x-default", absolute(path)]]);
}
function checkAlternates(actual: Alternative[], path: string, context: string) {
  expect.soft(actual.length, context + ": exactly 11 hreflang values").toBe(11);
  expect.soft(Object.fromEntries(actual.map(({ lang, url }) => [lang, canonicalHref(url)])), context + ": hreflang targets").toEqual(alternatives(path));
}

async function parseHtml(page: Page, html: string): Promise<DocumentInfo> {
  // Read the delivered document, not the client router's state. DOMParser handles
  // entities and streaming HTML; these are document-format queries, not UI locators.
  return page.evaluate(source => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const attrs = (selector: string, attribute: string) =>
      Array.from(doc.querySelectorAll(selector), el => el.getAttribute(attribute) ?? "");
    const textRoot = doc.querySelector("main") ?? doc.body;
    const clone = textRoot.cloneNode(true) as HTMLElement;
    clone.querySelectorAll("script,style,template").forEach(el => el.remove());
    const walker = doc.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    const text: string[] = [];
    while (walker.nextNode()) text.push(walker.currentNode.textContent ?? "");
    const refresh = Array.from(doc.querySelectorAll("meta[http-equiv]"))
      .find(el => el.getAttribute("http-equiv")?.toLowerCase() === "refresh");
    return {
      title: doc.title.trim(),
      description: doc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? "",
      canonical: attrs('link[rel="canonical"]', "href"),
      alternates: Array.from(doc.querySelectorAll('link[rel="alternate"][hreflang]'), el => ({
        lang: el.getAttribute("hreflang") ?? "", url: el.getAttribute("href") ?? "",
      })),
      lang: doc.documentElement.lang,
      robots: doc.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
      links: attrs("a[href]", "href"),
      ids: attrs("[id]", "id"),
      text: text.join(" "),
      refresh: refresh?.getAttribute("content")?.split(/;\s*url=/i)[1] ?? null,
    };
  }, html);
}

async function get(request: APIRequestContext, path: string) {
  const response = await request.get(path, { maxRedirects: 0, timeout: 30_000 });
  const result = { status: response.status(), headers: response.headers(), body: await response.text() };
  await response.dispose();
  return result;
}

function checkMetadata(doc: DocumentInfo, path: string, indexable: boolean) {
  const { locale, path: unlocalized } = splitLocale(path);
  expect.soft(doc.title, path + ": title").not.toBe("");
  expect.soft(doc.description, path + ": description").not.toBe("");
  expect.soft(doc.lang, path + ": document language").toBe(locale);
  expect.soft(doc.canonical.map(canonicalHref), path + ": canonical").toEqual([absolute(path)]);
  if (indexable) {
    expect.soft(doc.robots, path + ": indexable").not.toContain("noindex");
    checkAlternates(doc.alternates, unlocalized, path);
  } else {
    expect.soft(doc.robots, path + ": not indexed").toContain("noindex");
    expect.soft(doc.alternates, path + ": no public alternates").toEqual([]);
  }
}

function checkPrices(doc: DocumentInfo, path: string, locale: Locale) {
  const text = normalizedText(doc.text);
  const { path: route } = splitLocale(path);
  // Catalog copy and Intl can differ in spaces/decimal separators (e.g. Turkish).
  // Read numeric euro tokens in the locale's currency position, ignoring punctuation
  // after a complete amount but never accepting a prefix of a larger amount.
  const euroPattern = singlePrice(locale).startsWith("€")
    ? /€\s*(\d+(?:[.,]\d{1,2})?)(?!\d|[.,]\d)/gu
    : /(?<![\d.,])(\d+(?:[.,]\d{1,2})?)\s*€/gu;
  const values = [...text.matchAll(euroPattern)].map(match => Number(match[1].replace(",", ".")));
  const has = (display: string) => {
    const expected = Number(display.replace(/[^\d.,]/gu, "").replace(",", "."));
    expect.soft(values, path + ": displayed price " + display).toContain(expected);
  };
  if (["/", "/create", "/pricing", "/packs", "/dynamic-qr-code", "/faq"].includes(route)) has(singlePrice(locale));
  if (route === "/faq") {
    for (const sku of ["pack_10", "pack_50"] as const) has(formatPrice(locale, SKUS[sku].amount));
  }
  if (route === "/packs" || route === "/pricing") {
    for (const sku of ["pack_10", "pack_50"] as const) {
      has(formatPrice(locale, SKUS[sku].amount));
      has(formatPrice(locale, pricePerCode(sku)));
      expect.soft(text, path + ": pack saving").toMatch(new RegExp("(?:%" + "\\s*" + packSavingPercent(sku) + "|" + packSavingPercent(sku) + "\\s*%)"));
    }
  }
  if (route === "/pricing") {
    for (const sub of SUBSCRIPTIONS) {
      has(formatPrice(locale, sub.monthly));
      has(formatPrice(locale, sub.yearly));
    }
    has(formatPrice(locale, PARTNER_MONTHLY));
  }
}

async function inBatches<T>(items: readonly T[], run: (item: T) => Promise<void>) {
  for (let i = 0; i < items.length; i += 8) await Promise.all(items.slice(i, i + 8).map(run));
}

test("all sitemap pages and their internal links have valid status, metadata and language alternates", async ({ request, page, baseURL }, info) => {
  // 500+ requests per project. Bound concurrency and keep each response independent;
  // no production HTTP requests and no writes to the app/account.
  test.setTimeout(300_000);
  expect(LOCALES).toEqual(allLocales);
  const sitemap = await get(request, "/sitemap.xml");
  expect(sitemap.status).toBe(200);
  const entries = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) throw new Error("Invalid sitemap XML");
    return Array.from(doc.getElementsByTagNameNS("*", "url"), el => ({
      loc: el.getElementsByTagNameNS("*", "loc")[0]?.textContent?.trim() ?? "",
      alternates: Array.from(el.getElementsByTagNameNS("*", "link"), link => ({
        lang: link.getAttribute("hreflang") ?? "", url: link.getAttribute("href") ?? "",
      })),
    }));
  }, sitemap.body);
  expect(entries.length).toBeGreaterThan(0);
  const urls = new Set(entries.map(entry => entry.loc));
  expect(urls.size, "no duplicate sitemap locations").toBe(entries.length);
  const paths = new Set<string>();
  for (const entry of entries) {
    const url = new URL(entry.loc);
    expect(url.origin).toBe(canonicalOrigin);
    expect(url.search + url.hash).toBe("");
    paths.add(url.pathname);
    const { locale, path, prefixed } = splitLocale(url.pathname);
    expect.soft(locale !== "en" || !prefixed, entry.loc + ": unprefixed English").toBe(true);
    checkAlternates(entry.alternates, path, entry.loc);
    for (const other of LOCALES) expect.soft(urls.has(absolute(href(other, path))), entry.loc + ": reciprocal sitemap " + other).toBe(true);
  }
  // These independently-known public pages must not disappear from the sitemap.
  const requiredRoutes = [
    "/", "/create", "/pricing", "/packs", "/codex", "/developers", "/support",
    "/terms", "/privacy", "/refund-policy", "/dpa", "/cancel", "/faq", "/help",
    "/help/create-free", "/help/create-permanent", "/help/sign-in", "/help/edit-destination",
    "/help/edit-content", "/help/style-qr-code", "/help/download-qr-code", "/help/print-qr-code",
    "/help/test-qr-code", "/help/buy-pack", "/help/use-credits", "/help/bulk-csv",
    "/help/find-codes", "/help/organize-codes", "/help/archive-code", "/help/export-data",
    "/help/receipts", "/help/scan-statistics", "/help/manage-subscription", "/help/report-abuse",
    "/url-qr-code-generator", "/wifi-qr-code-generator", "/vcard-qr-code-generator",
    "/whatsapp-qr-code-generator", "/text-qr-code-generator", "/email-qr-code-generator",
    "/phone-qr-code-generator", "/sms-qr-code-generator", "/location-qr-code-generator",
    "/dynamic-qr-code", "/qr-code-for-restaurant-menu", "/qr-code-for-business-cards",
    "/qr-code-for-google-reviews", "/qr-code-for-packaging", "/gs1-digital-link-generator",
    "/qr-code-for-events", "/qr-code-for-real-estate",
    "/qr-code-landing-page", "/qr-code-contact-form", "/qr-code-for-appointments",
    "/help/make-page", "/help/page-photo", "/help/receive-requests", "/help/connect-crm", "/help/booking-link", "/help/page-after-plan",
  ];
  for (const route of requiredRoutes) {
    for (const lang of LOCALES) expect.soft(paths.has(href(lang, route)), "missing sitemap route " + href(lang, route)).toBe(true);
  }

  const documents = new Map<string, DocumentInfo>();
  const targets = new Map<string, Set<string>>();
  const origins = new Set([canonicalOrigin, new URL(baseURL!).origin]);
  function collectLinks(source: string, doc: DocumentInfo) {
    for (const raw of doc.links) {
      const url = new URL(raw, absolute(source));
      if (!origins.has(url.origin)) continue; // external (including mailto/tel), never requested
      const target = url.pathname + url.search + url.hash;
      if (!targets.has(target)) targets.set(target, new Set());
      targets.get(target)!.add(source);
    }
  }

  await inBatches([...paths], async path => {
    const response = await get(request, path);
    expect.soft(response.status, path + ": sitemap must be a direct 200").toBe(200);
    if (response.status !== 200) return;
    expect.soft(response.headers["content-type"], path + ": HTML").toContain("text/html");
    const doc = await parseHtml(page, response.body);
    documents.set(path, doc);
    expect.soft(doc.refresh, path + ": no hidden redirect").toBeNull();
    checkMetadata(doc, path, true);
    checkPrices(doc, path, splitLocale(path).locale);
    collectLinks(path, doc);
  });

  // Check all internal anchor destinations, deduping only HTTP requests (not fragments).
  // Recursively inspect linked public HTML outside the sitemap, such as login/report.
  const checked = new Set<string>();
  const approvedPrivate = new Set<string>();
  while (true) {
    const pending = [...new Set([...targets.keys()].map(target => target.split("#")[0]))]
      .filter(path => !checked.has(path));
    if (!pending.length) break;
    await inBatches(pending, async target => {
      checked.add(target);
      if (documents.has(target)) return;
      const response = await get(request, target);
      const { locale, path } = splitLocale(new URL(target, canonicalOrigin).pathname);
      if (privatePaths.has(path)) {
        // App Router may stream a redirect as a 200 HTML response. Check only
        // these named account tools and their exact locale-specific login target.
        let location = response.headers.location;
        if (response.status === 200) location = (await parseHtml(page, response.body)).refresh ?? "";
        expect.soft(redirects.has(response.status) || response.status === 200, target + ": auth redirect status").toBe(true);
        const login = new URL(location || "/", absolute(target));
        expect.soft(origins.has(login.origin), target + ": redirect stays on our site").toBe(true);
        expect.soft(login.pathname, target + ": correct sign-in redirect").toBe(href(locale, "/login"));
        expect.soft(login.searchParams.get("next"), target + ": correct post-login destination").toBe(href(locale, path));
        if (origins.has(login.origin) && login.pathname === href(locale, "/login") && login.searchParams.get("next") === href(locale, path)) {
          approvedPrivate.add(target);
          const loginTarget = login.pathname + login.search;
          if (!targets.has(loginTarget)) targets.set(loginTarget, new Set([target]));
        }
        return;
      }
      expect.soft(response.status, target + ": linked from " + [...(targets.get(target) ?? [])].join(", ")).toBe(200);
      if (response.status !== 200) return;
      if (assetPaths.has(path)) {
        expect.soft(response.body.trim(), target + ": nonempty asset").not.toBe("");
        return;
      }
      expect.soft(response.headers["content-type"], target + ": linked HTML").toContain("text/html");
      const doc = await parseHtml(page, response.body);
      documents.set(target, doc);
      expect.soft(doc.refresh, target + ": no unexpected streamed redirect").toBeNull();
      const pathname = new URL(target, canonicalOrigin).pathname;
      checkMetadata(doc, pathname, paths.has(pathname));
      collectLinks(target, doc);
    });
  }
  for (const [target, sources] of targets) {
    const url = new URL(target, canonicalOrigin);
    const path = url.pathname + url.search;
    if (!url.hash || approvedPrivate.has(path)) continue;
    const doc = documents.get(path);
    expect.soft(doc?.ids.includes(decodeURIComponent(url.hash.slice(1))), target + ": fragment linked from " + [...sources].join(", ")).toBe(true);
  }
  await info.attach("link-audit-summary", { body: JSON.stringify({ sitemapPages: paths.size, linkedUrls: targets.size, checkedDestinations: checked.size, signedOutAccountLinks: [...approvedPrivate] }, null, 2), contentType: "application/json" });
});
