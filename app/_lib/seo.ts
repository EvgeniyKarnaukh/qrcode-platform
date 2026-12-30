import type { Metadata } from "next";
import { createElement } from "react";
import seoCatalog, { type SeoMessages, type SeoPath } from "@/messages/seo";
import landingCatalog, { type LandingSlug } from "@/messages/landing";
import siteCatalog from "@/messages/site";
import pricingCatalog from "@/messages/pricing";
import packsCatalog from "@/messages/packs";
import faqCatalog from "@/messages/faq";
import { HELP_SLUGS } from "@/messages/help";
import { SKUS, PACK_SKUS, type Sku } from "@/modules/billing";
import { format, href, languageAlternates, LOCALES, type Catalog, type Locale, type Messages } from "@/modules/i18n";
import { singlePrice } from "./price.ts";
import { site } from "./site.ts";

export const LANDING_PATHS = (Object.keys(landingCatalog.en.pages) as LandingSlug[]).map((slug) => `/${slug}` as const);
export const INDEXABLE_PATHS = [
  "/", "/create", "/pricing", "/packs", "/codex", "/developers", "/support",
  "/terms", "/refund-policy", "/privacy", "/dpa", "/cancel", "/faq", "/help",
  ...HELP_SLUGS.map((slug) => `/help/${slug}` as const), ...LANDING_PATHS,
] as const satisfies readonly SeoPath[];

export function isIndexable(path: SeoPath): boolean {
  return (INDEXABLE_PATHS as readonly SeoPath[]).includes(path);
}

const PRIVATE_CANONICAL: Partial<Record<SeoPath, string>> = {
  "/dashboard/requests/[id]": "/dashboard/requests",
  "/form-privacy/[slug]": "/privacy",
  "/dashboard/receipts/[orderId]": "/dashboard/receipts",
  "/dashboard/receipts/[orderId]/cancel": "/dashboard/receipts",
  "/dashboard/cancelled/[id]": "/dashboard/plan",
  "/dashboard/scans/[id]": "/dashboard",
  "/dashboard/codes/[id]": "/dashboard",
  "/dashboard/codes/[id]/page": "/dashboard",
  "/dashboard/clients/[id]": "/dashboard/clients",
  "/admin/codes/[id]": "/admin/codes",
  "/admin/invoices/[id]": "/admin/invoices",
  "/admin/invoices/new": "/admin/invoices",
  // Never publish invitation/transfer secrets in metadata or alternate links.
  "/invite/[token]": "/login",
  "/transfer/[token]": "/login",
  "/[...missing]": "/",
};

export const canonicalUrl = (locale: Locale, path: string) => `${site.url}${href(locale, path)}`;

export function absoluteAlternates(path: string): Record<string, string> {
  return Object.fromEntries(Object.entries(languageAlternates(path)).map(([locale, url]) => [locale, `${site.url}${url}`]));
}

/** One policy for every route; no request/query data or account information enters metadata. */
export function pageMetadata(locale: Locale, path: SeoPath, copy: SeoMessages, canonicalPath?: string): Metadata {
  const { title, description: template } = copy[path];
  const description = template.replaceAll("{price}", singlePrice(locale));
  const index = isIndexable(path);
  const canonical = canonicalUrl(locale, canonicalPath ?? PRIVATE_CANONICAL[path] ?? path);
  return {
    metadataBase: new URL(site.url),
    title, description,
    alternates: index ? { canonical, languages: absoluteAlternates(path) } : { canonical },
    robots: { index, follow: index },
    openGraph: { siteName: site.brandName, title, description, url: canonical, type: "website", locale },
    twitter: { card: "summary", title, description },
    ...(path === "/invite/[token]" || path === "/transfer/[token]" ? { referrer: "no-referrer" as const } : {}),
  };
}

// Dynamic imports keep the pure metadata/schema builders usable in the Node test runner.
export async function seoMetadata(path: SeoPath, canonicalPath?: string): Promise<Metadata> {
  const { getLocale, getMessages } = await import("@/modules/i18n/server");
  const [locale, copy] = await Promise.all([getLocale(), getMessages(seoCatalog)]);
  return pageMetadata(locale, path, copy, canonicalPath);
}

export function sitemapEntries() {
  return INDEXABLE_PATHS.flatMap((path) => LOCALES.map((locale) => ({
    url: canonicalUrl(locale, path),
    alternates: { languages: absoluteAlternates(path) },
    priority: path === "/" ? 1 : path === "/create" || path === "/pricing" || path === "/packs" ? 0.9 : 0.6,
    changeFrequency: path === "/" ? "weekly" as const : "monthly" as const,
  })));
}

type Question = { q: string; a: string };
type SchemaNode = { "@type": string; [key: string]: unknown };
type CatalogReader = <T>(catalog: Catalog<T>) => Promise<Messages<T>>;
const orgId = `${site.url}/#organization`;
const provider = { "@type": "Organization", "@id": orgId, name: site.legal.name, url: site.url };

function faqNode(url: string, questions: readonly Question[]): SchemaNode {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: questions.map(({ q, a }) => ({
      "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

function applicationNode(url: string, name: string, description: string, home: boolean): SchemaNode {
  return {
    "@type": home ? "SoftwareApplication" : "WebApplication",
    "@id": `${url}#application`, name, description, url,
    applicationCategory: "UtilitiesApplication", operatingSystem: "Web",
    isAccessibleForFree: true, provider,
    offers: { "@type": "Offer", price: 0, priceCurrency: "EUR", url },
  };
}

/** The live displayed SKU catalog is the source of prices, including Irish VAT. */
function productNode(locale: Locale, sku: Sku, name: string, description: string): SchemaNode {
  const item = SKUS[sku];
  const url = canonicalUrl(locale, sku === "permanent_single" ? "/create" : `/packs#${sku}`);
  const price = item.amount / 100;
  const priceCurrency = item.currency.toUpperCase();
  return {
    "@type": "Product",
    "@id": sku === "permanent_single" ? `${url}#product` : `${url}-product`,
    sku, name, description, url,
    brand: { "@type": "Brand", name: site.brandName },
    offers: {
      "@type": "Offer", url, price, priceCurrency,
      availability: "https://schema.org/InStock", seller: provider,
      priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency, valueAddedTaxIncluded: true },
    },
  };
}

/** Every public route has a graph; private pages have no rich-result markup.
 * FAQ and product names use the very same catalogs as the visible pages.
 */
export async function pageGraph(locale: Locale, path: SeoPath, read: CatalogReader = (catalog) => catalog.load(locale)) {
  if (!isIndexable(path)) return null;
  const copy = await read(seoCatalog);
  const { title, description: template } = copy[path];
  const description = template.replaceAll("{price}", singlePrice(locale));
  const url = canonicalUrl(locale, path);
  const graph: SchemaNode[] = [{
    "@type": "WebPage", "@id": `${url}#webpage`, url, name: title, description, inLanguage: locale,
  }];

  if (path === "/") {
    const { home } = await read(siteCatalog);
    graph.push(
      { ...provider, alternateName: "Axion Web Studio Ltd", contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: canonicalUrl(locale, "/support") } },
      applicationNode(url, site.brandName, description, true),
      faqNode(url, [{ q: home.freeQ, a: home.freeA }, { q: home.subQ, a: home.subA }, { q: home.moveQ, a: home.moveA }]),
    );
  } else if (path === "/faq") {
    const t = await read(faqCatalog);
    graph.push(faqNode(url, Object.values(t.groups).flatMap((group) => group.items)));
  } else if (path === "/pricing") {
    const t = await read(pricingCatalog);
    graph.push(
      productNode(locale, "permanent_single", t.packs.singleName, t.packs.singleAudience),
      ...PACK_SKUS.map((sku) => productNode(locale, sku, format(t.packs.packName, { count: SKUS[sku].codes }), t.packs.included.join(". "))),
      faqNode(url, t.faq.items),
    );
  } else if (path === "/create") {
    const { create } = await read(siteCatalog);
    graph.push(productNode(locale, "permanent_single",
      format(create.createTitle, { price: singlePrice(locale) }), create.createPromise));
  } else if (path === "/packs") {
    const t = await read(packsCatalog);
    graph.push(...PACK_SKUS.map((sku) => productNode(locale, sku, t.packs[sku].title, t.packs[sku].fit)));
  } else if ((LANDING_PATHS as readonly string[]).includes(path)) {
    const t = await read(landingCatalog);
    const content = t.pages[path.slice(1) as LandingSlug];
    const fill = (text: string) => text.replaceAll("{price}", singlePrice(locale));
    graph.push(
      {
        "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: canonicalUrl(locale, "/") },
          { "@type": "ListItem", position: 2, name: content.nav, item: url },
        ],
      },
      ...(content.kind === "page" ? [productNode(locale, "permanent_single", fill(content.h1), description)] : [applicationNode(url, fill(content.h1), description, false)]),
      faqNode(url, content.faq.map(({ q, a }) => ({ q: fill(q), a: fill(a) }))),
    );
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Prevent a catalog string from escaping the native JSON-LD script tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export async function SeoJsonLd({ path }: { path: SeoPath }) {
  const { getLocale, getMessages } = await import("@/modules/i18n/server");
  const graph = await pageGraph(await getLocale(), path, getMessages);
  return graph ? createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: serializeJsonLd(graph) } }) : null;
}
