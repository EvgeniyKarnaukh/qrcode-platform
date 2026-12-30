import { expect, test } from "@playwright/test";
import { LOCALES } from "@/modules/i18n";
import en from "@/messages/help/en";
import de from "@/messages/help/de";
import fr from "@/messages/help/fr";
import es from "@/messages/help/es";
import it from "@/messages/help/it";
import pt from "@/messages/help/pt";
import nl from "@/messages/help/nl";
import pl from "@/messages/help/pl";
import uk from "@/messages/help/uk";
import tr from "@/messages/help/tr";
import { captureC27, dismissCookies } from "./new-look-c27-helpers";

const copy = { en, de, fr, es, it, pt, nl, pl, uk, tr };
const prefix = (locale: string) => locale === "en" ? "" : `/${locale}`;

test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("Help: every language searches the example from the first letter, with no URL change", async ({ page }) => {
  test.setTimeout(120_000);
  for (const locale of LOCALES) {
    const t = copy[locale];
    const base = prefix(locale);
    await page.goto(`${base}/help`);
    await dismissCookies(page);
    const search = page.getByTestId("help-search");
    const links = page.getByTestId("help-article-link");
    await expect(search).toHaveAttribute("placeholder", t.searchExample);
    await expect(search).toHaveAttribute("aria-label", t.search);
    await expect(links).toHaveCount(26);
    const example = t.searchExample.split(":").at(-1)!.trim();
    // Try the first letter and then the whole example, including uppercase and no diacritics.
    const query = example.toUpperCase().normalize("NFD").replace(/\p{M}/gu, "");
    await expect(async () => {
      await search.fill(query.slice(0, 1));
      await expect(page.getByTestId("help-search-status")).not.toBeEmpty({ timeout: 1000 });
    }).toPass({ timeout: 15000 });
    await expect(page.getByTestId("help-start-link")).toHaveCount(0);
    await search.fill(query);
    const print = page.getByTestId("help-article-link").filter({ hasText: t.articles["print-qr-code"].title });
    await expect(print).toHaveAttribute("href", `${base}/help/print-qr-code`);
    await expect(page.getByTestId("help-write")).toHaveCount(0);
    await expect(page.getByTestId("help-search-status")).toContainText(String(await links.count()));
    await expect(page).toHaveURL(new RegExp(`${base}/help$`));
    await search.fill("zzqqxxnevermatches");
    await expect(links).toHaveCount(0);
    await expect(page.getByTestId("help-nothing")).toHaveText(t.nothing);
    await expect(page.getByTestId("help-write")).toHaveAttribute("href", `${base}/support`);
    await expect(page.getByTestId("help-search-status")).toContainText("0");
    await search.press("Escape");
    await expect(search).toHaveValue("");
    await expect(links).toHaveCount(26);
    await search.fill(query);
    await search.fill("");
    await expect(links).toHaveCount(26);
    // All languages at 320px, in the index, open groups, and the article.
    await page.setViewportSize({ width: 320, height: 800 });
    const details = page.getByTestId("help-group");
    await expect(details.first()).not.toHaveAttribute("open", "");
    for (const group of await details.all()) {
      if (await group.getAttribute("open") === null) await group.getByTestId("help-group-summary").click();
      await expect(group).toHaveAttribute("open", "");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.goto(`${base}/help/print-qr-code`);
    await expect(page.getByTestId("help-article-title")).toHaveText(t.articles["print-qr-code"].title);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.setViewportSize({ width: test.info().project.name === "mobile" ? 360 : 1280, height: 800 });
  }
});

test("Help: responsive groups, keyboard, search states, article and fragment", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.goto("/help");
  await dismissCookies(page);
  const mobile = info.project.name === "mobile";
  const groups = page.getByTestId("help-group");
  const starts = page.getByTestId("help-start-link");
  const links = page.getByTestId("help-article-link");
  await expect(groups).toHaveCount(4);
  await expect(starts).toHaveCount(4);
  await expect(links).toHaveCount(26);
  if (mobile) {
    await expect(starts.first()).toBeVisible();
    await expect(groups.first()).not.toHaveAttribute("open", "");
  } else {
    await expect(starts.first()).toBeHidden();
    for (const group of await groups.all()) await expect(group).toHaveAttribute("open", "");
  }
  await captureC27(page, "help-default");
  const reached = new Set<string>();
  if (!mobile) await page.getByTestId("help-search").focus();
  for (const group of await groups.all()) {
    const summary = group.getByTestId("help-group-summary");
    if (mobile) {
      await summary.focus();
      await expect(summary).toBeFocused();
      if (await group.getAttribute("open") === null) await page.keyboard.press("Enter");
    } else await expect(summary).toBeHidden();
    await expect(group).toHaveAttribute("open", "");
    for (const link of await group.getByTestId("help-article-link").all()) {
      await page.keyboard.press("Tab");
      await expect(link).toBeFocused();
      reached.add((await link.getAttribute("href"))!);
    }
    await captureC27(page, `help-group-${await group.getAttribute("id")}`);
  }
  expect(reached.size).toBe(26);

  const search = page.getByTestId("help-search");
  await page.context().setOffline(true);
  // The result is a summary-only match, with no server available.
  await search.fill("POSTER");
  await expect(links.filter({ hasText: "Print a QR code" })).toBeVisible();
  await search.fill("print");
  await expect(page.getByTestId("help-search-status")).not.toBeEmpty();
  await expect(links.filter({ hasText: "Print a QR code" })).toBeVisible();
  await captureC27(page, "help-search-results");
  await search.fill("zzqqxx");
  await expect(page.getByTestId("help-nothing")).toBeVisible();
  await captureC27(page, "help-search-empty");
  await search.press("Escape");
  await expect(links).toHaveCount(26);
  await captureC27(page, "help-restored");
  await page.context().setOffline(false);

  await page.goto("/help#organization");
  await expect(groups.nth(2)).toHaveAttribute("open", "");
  await captureC27(page, "help-fragment");
  await page.goto("/help/edit-destination");
  const t = en;
  await expect(page.getByTestId("help-article-title")).toHaveText(t.articles["edit-destination"].title);
  await expect(page.getByTestId("help-steps")).toBeVisible();
  await expect(page.getByTestId("help-tool-link")).toHaveAttribute("href", "/dashboard");
  // Getting started now includes make-page and page-photo alongside the original five guides.
  const related = page.getByTestId("help-related-link");
  await expect(related).toHaveCount(6);
  expect(await related.evaluateAll(links => links.map(link => link.getAttribute("href")))).toEqual([
    "/help/create-free", "/help/create-permanent", "/help/sign-in", "/help/edit-content", "/help/make-page", "/help/page-photo",
  ]);
  await expect(page.getByTestId("help-write")).toHaveAttribute("href", "/support");
  await captureC27(page, "help-article");
  await page.getByTestId("help-back").click();
  await expect(links).toHaveCount(26);
});

test("Help: server renders every guide and remains usable without scripts", async ({ browser, request }, info) => {
  const html = await (await request.get("/help")).text();
  expect(html.match(/data-testid="help-article-link"/g)).toHaveLength(26);
  expect(html.match(/data-testid="help-start-link"/g)).toHaveLength(4);
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3000", viewport: { width: info.project.name === "mobile" ? 360 : 1280, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto("/help");
    const groups = page.getByTestId("help-group");
    const links = page.getByTestId("help-article-link");
    await expect(links).toHaveCount(26);
    await page.getByTestId("help-search").fill("print");
    await expect(links).toHaveCount(26);
    for (const group of await groups.all()) {
      if (await group.getAttribute("open") === null) {
        const summary = group.getByTestId("help-group-summary");
        await summary.focus();
        await summary.press("Enter");
      }
      for (const link of await group.getByTestId("help-article-link").all()) await expect(link).toBeVisible();
    }
    await links.first().click();
    await expect(page.getByTestId("help-article-title")).toHaveText("Create a free QR code");
  } finally {
    await context.close();
  }
});
