import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import launch from "../docs/agents/specs/C-37/texts/launch.json";
import { href, LOCALES } from "@/modules/i18n";
import { DEFAULT_PLANS } from "@/modules/entitlements";
import { planFeatures } from "@/app/[lang]/pricing/plans";
import pricing from "@/messages/pricing/en";
import { singlePrice } from "../app/_lib/price";
import { captureC27, dismissCookies } from "./new-look-c27-helpers";

const landing = Object.keys(launch.en.landing) as (keyof typeof launch.en.landing)[];
const guides = Object.keys(launch.en.help) as (keyof typeof launch.en.help)[];
const normal = (s: string) => s.replace(/\s+/gu, " ").trim();

for (const locale of LOCALES) {
  test(`C-44 ${locale}: all new public copy, links and metadata are delivered by the server`, async ({ page, request }) => {
    test.setTimeout(120_000);
    const copy = launch[locale];
    const fill = (s: string) => normal(s.replaceAll("{price}", singlePrice(locale)));
    async function read(path: string) {
      const response = await request.get(href(locale, path));
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      await response.dispose();
      return page.evaluate(source => {
        const d = new DOMParser().parseFromString(source, "text/html");
        const graph = JSON.parse(d.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}");
        d.querySelectorAll("script,style,template").forEach(node => node.remove());
        return { title: d.title, description: d.querySelector('meta[name="description"]')?.getAttribute("content"),
          canonical: d.querySelector('link[rel="canonical"]')?.getAttribute("href"),
          languages: d.querySelectorAll('link[rel="alternate"][hreflang]').length,
          text: d.querySelector("main")?.textContent ?? "", h1: d.querySelector("main h1")?.textContent,
          links: Array.from(d.querySelectorAll("main a"), a => a.getAttribute("href")),
          preview: d.querySelector('[data-testid="page-landing-preview"]')?.getAttribute("sandbox"),
          graph: graph["@graph"] ?? [] };
      }, html);
    }
    const prices = await read("/pricing");
    for (const text of Object.values(copy.pricing)) expect(normal(prices.text)).toContain(normal(text));
    for (const slug of landing) {
      const c = copy.landing[slug], path = `/${slug}`, d = await read(path);
      expect(d.title).toBe(c.title);
      expect(normal(d.description ?? "")).toBe(fill(locale === "nl" && slug === "qr-code-for-appointments" ? c.description.replace(/^Een /, "") : c.description));
      expect(d.h1).toBe(c.h1);
      expect(d.canonical).toBe("https://lifetimeqrcode.com" + href(locale, path));
      expect(d.languages).toBe(11);
      expect(d.preview).toBe("");
      expect(d.links).toContain(href(locale, "/create?kind=page"));
      for (const text of [c.intro, ...c.steps, ...c.sections.flatMap(s => [s.heading, ...s.paragraphs]), ...c.faq.flatMap(q => [q.q, q.a])]) {
        expect(normal(d.text), path).toContain(fill(text));
      }
      expect(d.graph).toContainEqual(expect.objectContaining({ "@type": "Product", offers: expect.objectContaining({ price: 29, priceCurrency: "EUR" }) }));
      expect(d.graph).toContainEqual(expect.objectContaining({ "@type": "FAQPage",
        mainEntity: c.faq.map(q => ({ "@type": "Question", name: q.q.replaceAll("{price}", singlePrice(locale)), acceptedAnswer: { "@type": "Answer", text: q.a.replaceAll("{price}", singlePrice(locale)) } })) }));
    }
    for (const slug of guides) {
      const c = copy.help[slug], path = `/help/${slug}`, d = await read(path);
      expect(d.h1).toBe(c.title);
      expect(d.title).toBe(c.title);
      expect(d.description).toBe(c.summary);
      expect(d.canonical).toBe("https://lifetimeqrcode.com" + href(locale, path));
      expect(d.languages).toBe(11);
      expect(normal(d.text)).toContain(normal(c.summary));
      for (const step of c.steps) {
        const corrected = locale === "uk" ? step.replace("ввімкніть форму зв’язку", "ввімкніть «Форма зв’язку»").replace("залишається в «Запитах»", "залишається в розділі «Запити»").replace("ввімкніть кнопку запису", "ввімкніть «Кнопка запису»") : step;
        expect(normal(d.text), path).toContain(normal(corrected));
      }
      for (const related of guides.filter(g => g !== slug)) expect(d.links).toContain(href(locale, `/help/${related}`));
    }
  });
}

test("C-44 plan claims are driven by entitlement and live switches", () => {
  for (const plan of ["business", "agency"] as const) {
    const off = planFeatures(plan, "en", pricing.subs);
    const on = planFeatures(plan, "en", pricing.subs, { customDomain: true, pageForm: true, pageBooking: true, connections: true });
    for (const key of ["page_form", "page_booking", "connections"] as const) {
      expect(DEFAULT_PLANS[plan].features).toContain(key);
      expect(off.some(row => row.key === key)).toBe(false);
      expect(on).toContainEqual({ key, text: launch.en.pricing[key] });
    }
  }
});

test("C-44 English legal Part A verbatim", async ({ request, page }) => {
  const partA = readFileSync("docs/agents/specs/C-37/legal.md", "utf8").split("## Part A:")[1]!.split("## Part B:")[0]!;
  for (const path of ["/terms", "/privacy", "/dpa"]) {
    const section = partA.split(`### \`${path}\``)[1]!.split("### ")[0]!;
    const quotes = section.split("\n").filter(line => line.startsWith("> ")).map(line => normal(line.slice(2).replace(/^[-] /, "").replaceAll("**", "")));
    const html = await (await request.get(path)).text();
    const text = normal(await page.evaluate(source => {
      const d = new DOMParser().parseFromString(source, "text/html");
      d.querySelectorAll("script,style,template").forEach(node => node.remove());
      return d.body.textContent ?? "";
    }, html));
    for (const quote of quotes) expect(text, path).toContain(quote);
  }
});

test("C-44 responsive pictures, disclosure and axe", async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  for (const slug of landing) {
    await page.goto(`/${slug}`);
    await dismissCookies(page);
    await expect(page.getByTestId("page-landing-create")).toHaveAttribute("href", "/create?kind=page");
    await captureC27(page, `${slug}-initial`);
    for (let i = 0; i < launch.en.landing[slug].faq.length; i++) await page.getByTestId(`landing-faq-${i}`).click();
    await captureC27(page, `${slug}-faq-open`);
  }
  for (const slug of guides) {
    await page.goto(`/help/${slug}`);
    await captureC27(page, `help-${slug}`);
  }
  await page.goto("/pricing");
  await captureC27(page, "pricing-default");
  for (const plan of ["business", "agency"]) await page.getByTestId(`plan-more-toggle-${plan}`).click();
  await captureC27(page, "pricing-expanded");
  for (const path of ["terms","privacy","dpa"]) {
    await page.goto(`/${path}`);
    await captureC27(page, path);
  }
  for (const locale of ["en", "de", "uk"] as const) {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of [...landing.map(slug => `/${slug}`), ...guides.map(slug => `/help/${slug}`), "/pricing", "/terms", "/privacy", "/dpa"]) {
      await page.goto(href(locale, path));
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${locale} ${path}`).toBeLessThanOrEqual(320);
    }
  }
});
