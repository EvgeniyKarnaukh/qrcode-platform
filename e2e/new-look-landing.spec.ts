import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import jsQR from "jsqr";
import type { LandingMessages } from "@/messages/landing";
import en from "@/messages/landing/en";
import de from "@/messages/landing/de";
import fr from "@/messages/landing/fr";
import es from "@/messages/landing/es";
import it from "@/messages/landing/it";
import pt from "@/messages/landing/pt";
import nl from "@/messages/landing/nl";
import pl from "@/messages/landing/pl";
import uk from "@/messages/landing/uk";
import tr from "@/messages/landing/tr";
import generator from "@/messages/generator";
import { href, LOCALES, type Locale } from "@/modules/i18n";
import { LANDING_SLUGS } from "../app/_components/landing/slugs";
import { singlePrice } from "../app/_lib/price";
import mainSeo from "./fixtures/c35-main-seo.json";
import { captureC27, dismissCookies } from "./new-look-c27-helpers";

// Snapshot from the unmodified main (91fde44): exact title, description,
// canonical/hreflang and digest of the complete emitted JSON-LD script.
// Do not regenerate these from the implementation under test.
// Imported directly: Playwright wraps the lazy imports of landing.load() once more, so it would
// quietly answer with the English fallback in every language.
const landing: Record<Locale, LandingMessages> = { en, de, fr, es, it, pt, nl, pl, uk, tr };
const legacySlugs = LANDING_SLUGS.filter(slug => landing.en.pages[slug].kind !== "page");
const localizedSlugs = ["wifi-qr-code-generator", "qr-code-for-restaurant-menu", "gs1-digital-link-generator"] as const;
const normal = (text: string) => text.replace(/\s+/gu, " ").trim();

test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("C-35 server HTML preserves every passage, link and main's SEO", async ({ page, request }) => {
  test.setTimeout(180_000);
  for (const locale of LOCALES) {
    const copy = landing[locale];
    for (const slug of locale === "en" ? legacySlugs : localizedSlugs) {
      const path = href(locale, `/${slug}`);
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      await response.dispose();
      const doc = await page.evaluate(source => {
        // Parse the original response independently of hydration, including
        // text inside closed native details, but not React scripts/templates.
        const doc = new DOMParser().parseFromString(source, "text/html");
        const graph = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'), node => node.textContent);
        const title = doc.title;
        const description = doc.querySelector('meta[name="description"]')?.getAttribute("content");
        const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute("href");
        const alternates = Object.fromEntries(Array.from(doc.querySelectorAll('link[rel="alternate"][hreflang]'), node => [node.getAttribute("hreflang"), node.getAttribute("href")]));
        doc.querySelectorAll("script,style,template").forEach(node => node.remove());
        const main = doc.querySelector("main")!;
        const text = (selector: string) => Array.from(main.querySelectorAll(selector), el => el.textContent ?? "");
        const links = Array.from(main.querySelectorAll('a[data-testid^="landing-link-"]'), a => ({ href: a.getAttribute("href"), current: a.getAttribute("aria-current") }));
        return { title, description, canonical, alternates, graph, h1: text("h1"), paragraphs: text("p"),
          h2: text('section[aria-labelledby="steps"] h2, section[aria-labelledby="faq-title"] h2, nav:has(a[data-testid^="landing-link-"]) h2'), steps: text("ol li > span:last-child"), questions: text('summary[data-testid^="landing-faq-"]'),
          answers: text('details:has(summary[data-testid^="landing-faq-"]) > p'), links,
          createLinks: main.querySelectorAll('a[href$="/create"]').length };
      }, html);
      const expected = mainSeo[path as keyof typeof mainSeo];
      expect(expected, path).toBeDefined();
      expect(doc.graph, path).toHaveLength(1);
      expect({ title: doc.title, description: doc.description, canonical: doc.canonical, alternates: doc.alternates,
        jsonLdSha256: createHash("sha256").update(doc.graph[0]!).digest("hex") }, path).toEqual(expected);
      const content = copy.pages[slug];
      const fill = (text: string) => normal(text.replaceAll("{price}", singlePrice(locale)));
      expect(doc.h1.map(normal), path).toEqual([fill(content.h1)]);
      expect(doc.paragraphs.map(normal), path).toContain(fill(content.intro));
      expect(doc.steps.map(normal), path).toEqual(content.steps.map(fill));
      expect(doc.h2.map(normal), path).toEqual([copy.stepsHeading, ...content.sections.map(section => fill(section.heading)), copy.faqHeading, copy.typesHeading, copy.usesHeading].map(normal));
      for (const section of content.sections) for (const text of section.paragraphs) expect(doc.paragraphs.map(normal), path).toContain(fill(text));
      expect(doc.questions.map(normal), path).toEqual(content.faq.map(item => fill(item.q)));
      expect(doc.answers.map(normal), path).toEqual(content.faq.map(item => fill(item.a)));
      expect(doc.links, path).toHaveLength(20);
      expect(doc.links.map(link => link.href).sort(), path).toEqual(LANDING_SLUGS.map(slug => href(locale, `/${slug}`)).sort());
      expect(doc.links.filter(link => link.current === "page"), path).toEqual([{ href: path, current: "page" }]);
      expect(doc.createLinks, path).toBe(content.kind === "gs1" ? 0 : 1);
    }
  }
});

async function decodedPng(page: Page, expected: string, testId = "free-download-png") {
  const button = page.getByTestId(testId);
  await expect(button).toBeEnabled();
  // The QR uses deferred state; retry the actual file decode, never a DOM
  // attribute or the preview, until the most recent input has rendered.
  await expect(async () => {
    const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
    const bytes = await readFile((await download.path())!);
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    const pixels = await page.evaluate(async base64 => {
      const image = new Image(); image.src = "data:image/png;base64," + base64; await image.decode();
      const canvas = document.createElement("canvas"); canvas.width = 500; canvas.height = Math.round(image.height * 500 / image.width);
      const ctx = canvas.getContext("2d")!; ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return { data: Array.from(ctx.getImageData(0, 0, canvas.width, canvas.height).data), width: canvas.width, height: canvas.height };
    }, bytes.toString("base64"));
    expect(jsQR(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height)?.data).toBe(expected);
  }).toPass({ timeout: 15_000 });
}

const inputs: Record<string, { fields: [string, string][]; payload: string }> = {
  website: { fields: [["free-link", "https://example.com/menu"]], payload: "https://example.com/menu" },
  wifi: { fields: [["free-wifi-ssid", "Cafe Guest"], ["free-wifi-password", "testpassword"]], payload: "WIFI:T:WPA;S:Cafe Guest;P:testpassword;;" },
  contact: { fields: [["contact-firstName", "Ada"], ["contact-lastName", "Lovelace"]], payload: "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Lovelace;Ada;;;\r\nFN:Ada Lovelace\r\nEND:VCARD" },
  whatsapp: { fields: [["whatsapp-phone", "+353871234567"], ["whatsapp-message", "Hello"]], payload: "https://wa.me/353871234567?text=Hello" },
  text: { fields: [["free-text", "A lifetime of QR codes"]], payload: "A lifetime of QR codes" },
  email: { fields: [["email-to", "hello@example.com"], ["email-subject", "Hello world"]], payload: "mailto:hello@example.com?subject=Hello%20world" },
  phone: { fields: [["free-phone", "+353871234567"]], payload: "tel:+353871234567" },
  sms: { fields: [["sms-phone", "+353871234567"], ["sms-message", "Hello"]], payload: "SMSTO:+353871234567:Hello" },
  location: { fields: [["location-latitude", "53.3498"], ["location-longitude", "-6.2603"]], payload: "https://www.google.com/maps/search/?api=1&query=53.3498,-6.2603" },
  gs1: { fields: [["gs1-gtin", "9520123456788"], ["gs1-website", "brand.example"]], payload: "https://brand.example/01/09520123456788" },
};

for (const slug of legacySlugs) {
  test(`C-35 ${slug}: initial kind, real PNG, FAQ and pictures`, async ({ page }) => {
    test.setTimeout(120_000);
    const content = landing.en.pages[slug];
    await page.goto(`/${slug}`);
    await dismissCookies(page);
    const gs1 = content.kind === "gs1";
    await expect(page.getByTestId("offer-make")).toHaveCount(gs1 ? 0 : 1);
    if (gs1) await expect(page.getByTestId("gs1-gtin")).toBeVisible();
    else {
      await expect(page.getByTestId("kind-picker")).toHaveAccessibleName(`${generator.en.kindLegend} ${generator.en.kinds[content.kind as keyof typeof generator.en.kinds]}`);
      await expect(page.getByTestId(`kind-${content.kind}`)).toHaveAttribute("aria-pressed", "true");
    }
    await expect(page.getByTestId(`landing-link-${slug}`)).toHaveAttribute("aria-current", "page");
    await captureC27(page, `${slug}-initial`);
    const { fields, payload } = inputs[content.kind];
    for (const [id, value] of fields) await page.getByTestId(id).fill(value);
    await decodedPng(page, payload, gs1 ? "download-png" : undefined);
    await captureC27(page, `${slug}-ready`);
    if (content.kind === "wifi") {
      const options = page.getByTestId("wifi-options");
      await expect(options).toContainText("WPA");
      await expect(page.getByTestId("wifi-security")).toBeHidden();
      await options.focus(); await page.keyboard.press("Enter");
      await expect(page.getByTestId("wifi-security")).toBeVisible();
      await captureC27(page, "wifi-options-wpa");
      await page.getByTestId("wifi-security").selectOption("WEP");
      await expect(options).toContainText("WEP");
      await decodedPng(page, "WIFI:T:WEP;S:Cafe Guest;P:testpassword;;");
      await captureC27(page, "wifi-options-wep");
      await page.getByTestId("wifi-security").selectOption("nopass");
      await expect(options).toContainText(generator.en.fields.security.none);
      await expect(page.getByTestId("free-wifi-password")).toHaveCount(0);
      await decodedPng(page, "WIFI:T:nopass;S:Cafe Guest;;");
      await page.getByTestId("wifi-hidden").check();
      await decodedPng(page, "WIFI:T:nopass;S:Cafe Guest;H:true;;");
      await captureC27(page, "wifi-options-hidden");
      await options.click();
      await expect(page.getByTestId("wifi-security")).toBeHidden();
      await decodedPng(page, "WIFI:T:nopass;S:Cafe Guest;H:true;;");
    }
    if (gs1) {
      await page.getByTestId("gs1-more").click();
      await page.getByTestId("gs1-batch").fill("L/7");
      await page.getByTestId("gs1-serial").fill("42");
      await page.getByTestId("gs1-expiry").fill("2027-12-31");
      await decodedPng(page, "https://brand.example/01/09520123456788/10/L%2F7/21/42?17=271231", "download-png");
      await page.getByTestId("style-more-settings").click();
      await captureC27(page, "gs1-options");
    }
    for (let index = 0; index < content.faq.length; index++) {
      const toggle = page.getByTestId(`landing-faq-${index}`);
      await toggle.focus(); await page.keyboard.press("Enter");
      expect(await toggle.evaluate(el => (el.parentElement as HTMLDetailsElement).open)).toBe(true);
    }
    await captureC27(page, `${slug}-faq-open`);
    if (slug === "url-qr-code-generator") {
      await page.getByTestId("free-design").click();
      await captureC27(page, "landing-design");
      await page.getByTestId("free-design-close").click();
      await page.getByTestId("free-print").click();
      await captureC27(page, "landing-print");
      await page.getByTestId("free-print-close").click();
      await page.getByTestId("kind-picker").click();
      await captureC27(page, "landing-kind-picker");
    }
  });
}

async function narrow(page: Page, locale: Locale) {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const slug of legacySlugs) {
    await page.goto(href(locale, `/${slug}`));
    await dismissCookies(page);
    await expect(page.getByTestId(`landing-link-${slug}`)).toBeAttached();
    const content = landing[locale].pages[slug];
    for (let i = 0; i < content.faq.length; i++) await page.getByTestId(`landing-faq-${i}`).click();
    if (content.kind === "wifi") await page.getByTestId("wifi-options").click();
    if (content.kind === "gs1") await page.getByTestId("gs1-more").click();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${locale}/${slug}`).toBeLessThanOrEqual(320);
    if ((localizedSlugs as readonly string[]).includes(slug)) await captureC27(page, `${locale}-320-${slug}-open`);
  }
}

// Both viewport projects already test all English states; the 170 narrow
// visits run only in the mobile project to keep CI within its time budget.
for (const locale of LOCALES) {
  test(`C-35 ${locale}: all 17 pages fit 320px with rows open`, async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "320px coverage runs in the mobile project");
    test.setTimeout(180_000);
    await narrow(page, locale);
  });
}
