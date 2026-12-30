import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readdirSync } from "node:fs";
import * as nodeModule from "node:module";
import type { ResolveFnOutput, ResolveHookContext } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

// App code uses the repository's public @/ entry points. Resolve that alias for
// these pure app-builder tests in Node, without a new runtime dependency.
const root = fileURLToPath(new URL("../", import.meta.url));
// Node >=22.18 supports synchronous hooks; the repository still uses Node 20 types.
type Resolve = (specifier: string, context: ResolveHookContext) => ResolveFnOutput;
const { registerHooks } = nodeModule as typeof nodeModule & {
  registerHooks(hooks: { resolve: (specifier: string, context: ResolveHookContext, nextResolve: Resolve) => ResolveFnOutput }): void;
};
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = join(root, specifier.slice(2));
    const file = [base, base + ".ts", join(base, "index.ts")].find((candidate) =>
      candidate.endsWith(".ts") && existsSync(candidate));
    return nextResolve(file ? pathToFileURL(file).href : specifier, context);
  },
});
const { INDEXABLE_PATHS, LANDING_PATHS, pageMetadata, pageGraph, canonicalUrl, sitemapEntries, serializeJsonLd, isIndexable } = await import("../app/_lib/seo.ts");
const { default: catalog } = await import("../messages/seo/index.ts");
const { default: landing } = await import("../messages/landing/index.ts");
const { default: siteCopy } = await import("../messages/site/index.ts");
const { default: pricing } = await import("../messages/pricing/index.ts");
const { default: faq } = await import("../messages/faq/index.ts");
const { default: help, HELP_SLUGS, isHelpSlug } = await import("../messages/help/index.ts");
const { HELP_GROUPS, HELP_ACTIONS } = await import("../app/[lang]/help/articles.ts");
const { LOCALES } = await import("./i18n/index.ts");
const { singlePrice } = await import("../app/_lib/price.ts");
const { SKUS } = await import("./billing/index.ts");
const { default: robots } = await import("../app/robots.ts");
const { default: sitemap } = await import("../app/sitemap.ts");
import type { SeoPath } from "../messages/seo/index.ts";

const routes = Object.keys(catalog.en) as SeoPath[];
function pageRoutes(dir: string, prefix = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? pageRoutes(join(dir, f.name), prefix + "/" + f.name)
      : f.name === "page.tsx" ? [prefix || "/"] : []);
}

test("all localized page routes have metadata entries and unique bounded title and description", async () => {
  const actualRoutes = pageRoutes(join(root, "app/[lang]")).flatMap((route) =>
    route === "/help/[slug]" ? HELP_SLUGS.map((slug) => `/help/${slug}`) : [route]);
  assert.deepEqual([...routes].sort(), actualRoutes.sort());
  for (const locale of LOCALES) {
    const copy = await catalog.load(locale);
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of routes) {
      const metadata = pageMetadata(locale, path, copy);
      const { title, description: template } = copy[path];
      const description = template.replaceAll("{price}", singlePrice(locale));
      assert.ok(title.length > 0 && title.length <= 60, `${locale} ${path}: ${title.length} title chars`);
      assert.ok(description.length > 0 && description.length <= 155, `${locale} ${path}: ${description.length} description chars`);
      assert.ok(!titles.has(title), `${locale} duplicate title: ${title}`);
      assert.ok(!descriptions.has(description), `${locale} duplicate description: ${description}`);
      titles.add(title); descriptions.add(description);
      assert.equal(metadata.title, title);
      assert.equal(metadata.description, description);
      const canonical = metadata.alternates?.canonical;
      assert.equal(typeof canonical, "string", path);
      assert.equal(new URL(String(canonical)).origin, "https://lifetimeqrcode.com");
      assert.deepEqual(metadata.robots, { index: isIndexable(path), follow: isIndexable(path) });
      if (isIndexable(path)) {
        assert.equal(canonical, canonicalUrl(locale, path));
        const languages = metadata.alternates?.languages;
        assert.equal(languages?.["x-default"], canonicalUrl("en", path));
        for (const language of LOCALES) assert.equal(languages?.[language], canonicalUrl(language, path));
      } else {
        assert.equal(metadata.alternates?.languages, undefined);
        assert.ok(!String(canonical).includes("[") && !String(canonical).includes("token"));
      }
    }
  }
});

test("sitemap contains exactly the public localized canonicals and reciprocal alternates; robots exposes sitemap", () => {
  const entries = sitemapEntries();
  assert.deepEqual(sitemap(), entries);
  assert.equal(entries.length, INDEXABLE_PATHS.length * LOCALES.length);
  const urls = new Set(entries.map((entry) => entry.url));
  assert.equal(urls.size, entries.length);
  for (const path of routes) for (const locale of LOCALES) {
    assert.equal(urls.has(canonicalUrl(locale, path)), isIndexable(path));
    if (isIndexable(path)) {
      const entry = entries.find((e) => e.url === canonicalUrl(locale, path))!;
      for (const language of LOCALES) assert.ok(urls.has(entry.alternates.languages[language]));
      assert.equal(entry.alternates.languages["x-default"], canonicalUrl("en", path));
    }
  }
  assert.equal(robots().sitemap, "https://lifetimeqrcode.com/sitemap.xml");
  assert.deepEqual(robots().rules, { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", "/qr/"] });
});

test("every page and language emits exactly the appropriate valid JSON-LD graph", async () => {
  for (const locale of LOCALES) {
    const l = await landing.load(locale);
    const { home } = await siteCopy.load(locale);
    const p = await pricing.load(locale);
    const f = await faq.load(locale);
    for (const path of routes) {
      const doc = await pageGraph(locale, path);
      if (!isIndexable(path)) { assert.equal(doc, null, path); continue; }
      assert.ok(doc);
      assert.equal(doc["@context"], "https://schema.org");
      const graph = doc["@graph"];
      assert.deepEqual(JSON.parse(serializeJsonLd(doc)), doc);
      assert.ok(!/"(?:aggregateRating|review|ratingValue|reviewCount)"\s*:/.test(JSON.stringify(doc)), path);
      const url = canonicalUrl(locale, path);
      const title = graph.find((n) => n["@type"] === "WebPage");
      assert.ok(title && title.name && title.description);
      assert.equal(title.url, url);
      assert.equal(title.inLanguage, locale);
      assert.equal(new Set(graph.map((n) => n["@id"])).size, graph.length);
      const isLanding = (LANDING_PATHS as readonly string[]).includes(path);
      const required = ["WebPage"];
      if (path === "/") required.push("Organization", "SoftwareApplication", "FAQPage");
      if (path === "/faq") required.push("FAQPage");
      if (path === "/create") required.push("Product");
      if (path === "/pricing") required.push("Product", "Product", "Product", "FAQPage");
      if (path === "/packs") required.push("Product", "Product");
      if (isLanding) required.push("BreadcrumbList", l.pages[path.slice(1) as keyof typeof l.pages].kind === "page" ? "Product" : "WebApplication", "FAQPage");
      assert.deepEqual(graph.map(n => n["@type"]).sort(), required.sort(), `${locale} ${path}`);
      for (const node of graph) {
        if (node["@type"] === "Organization") {
          assert.equal(node.name, "Axion Web Studio Limited");
          assert.equal(node.url, "https://lifetimeqrcode.com");
          // The address is only given to people who ask for it (app/_components/support-email).
          assert.equal(node.email, undefined);
          assert.equal((node.contactPoint as { url: string }).url, canonicalUrl(locale, "/support"));
        } else if (node["@type"] === "SoftwareApplication" || node["@type"] === "WebApplication") {
          assert.ok(node.name && node.applicationCategory && node.operatingSystem);
          assert.equal(node.url, url);
          assert.deepEqual(node.offers, { "@type": "Offer", price: 0, priceCurrency: "EUR", url });
        } else if (node["@type"] === "Product") {
          assert.ok(node.name && node.description && node.url);
          const sku = node.sku as keyof typeof SKUS;
          const item = SKUS[sku];
          assert.ok(item);
          const offer = node.offers as { price: number; priceCurrency: string; url: string; availability: string; priceSpecification: { price: number; priceCurrency: string; valueAddedTaxIncluded: boolean } };
          assert.equal(offer.price, item.amount / 100);
          assert.equal(offer.priceCurrency, "EUR");
          assert.equal(offer.url, node.url);
          assert.equal(offer.availability, "https://schema.org/InStock");
          assert.deepEqual(offer.priceSpecification, { "@type": "UnitPriceSpecification", price: item.amount / 100, priceCurrency: "EUR", valueAddedTaxIncluded: true });
        } else if (node["@type"] === "BreadcrumbList") {
          const content = l.pages[path.slice(1) as keyof typeof l.pages];
          assert.deepEqual(node.itemListElement, [
            { "@type": "ListItem", position: 1, name: l.breadcrumbHome, item: canonicalUrl(locale, "/") },
            { "@type": "ListItem", position: 2, name: content.nav, item: url },
          ]);
        } else if (node["@type"] === "FAQPage") {
          const questions = path === "/" ? [{ q: home.freeQ, a: home.freeA }, { q: home.subQ, a: home.subA }, { q: home.moveQ, a: home.moveA }]
            : path === "/faq" ? Object.values(f.groups).flatMap((g) => g.items)
            : path === "/pricing" ? p.faq.items
            : l.pages[path.slice(1) as keyof typeof l.pages].faq.map(({ q, a }) => ({ q: q.replaceAll("{price}", singlePrice(locale)), a: a.replaceAll("{price}", singlePrice(locale)) }));
          assert.ok(questions.length);
          assert.deepEqual(node.mainEntity, questions.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })));
        }
      }
    }
  }
});

test("JSON-LD script escaping prevents closing the script element", () => {
  const value = { name: "</script><script>alert(1)</script>" };
  const encoded = serializeJsonLd(value);
  assert.ok(!encoded.includes("<"));
  assert.deepEqual(JSON.parse(encoded), value);
});

test("FAQ and help directory cover all locales and every article resolves to a real tool", async () => {
  assert.equal(HELP_SLUGS.length, 26);
  assert.deepEqual(Object.values(HELP_GROUPS).flat().sort(), [...HELP_SLUGS].sort());
  assert.deepEqual(Object.keys(HELP_ACTIONS).sort(), [...HELP_SLUGS].sort());
  assert.equal(isHelpSlug("missing"), false);
  assert.equal(isHelpSlug("constructor"), false);
  for (const slug of HELP_SLUGS) {
    assert.ok(isHelpSlug(slug));
    assert.ok(isIndexable(`/help/${slug}`));
    assert.ok(routes.includes(HELP_ACTIONS[slug].split(/[?#]/)[0] as SeoPath));
  }
  for (const locale of LOCALES) {
    const [f, h, seo] = await Promise.all([faq.load(locale), help.load(locale), catalog.load(locale)]);
    const questions = Object.values(f.groups).flatMap((g) => g.items);
    assert.ok(questions.length >= 15 && questions.length <= 20);
    assert.equal(new Set(questions.map((item) => item.q)).size, questions.length);
    assert.ok(questions.every(({ q, a }) => q.trim() && a.trim()));
    for (const slug of HELP_SLUGS) {
      const article = h.articles[slug];
      assert.ok(article.title.trim() && article.summary.trim());
      assert.ok(article.steps.length >= 3 && article.steps.every((step) => step.trim()));
      assert.equal(seo[`/help/${slug}`].title, article.title);
      assert.equal(seo[`/help/${slug}`].description, article.summary);
    }
  }
});

test("every catalog loader returns its own translation, not the English fallback", async () => {
  const messages = new URL("../messages/", import.meta.url);
  for (const namespace of readdirSync(messages)) {
    // emails-safety is read from en.ts directly and has no index.
    if (!existsSync(new URL(`${namespace}/index.ts`, messages))) continue;
    const { default: loaded } = await import(new URL(`${namespace}/index.ts`, messages).href);
    for (const locale of LOCALES) {
      const { default: file } = await import(new URL(`${namespace}/${locale}.ts`, messages).href);
      assert.deepEqual(await loaded.load(locale), file, `${namespace}.${locale}`);
    }
  }
});
