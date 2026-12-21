import { expect, test } from "@playwright/test";

test("language switch keeps the page, query and fragment, with unprefixed English", async ({ page }) => {
  await page.goto("/pricing?source=language-test#language-test");
  const switcher = page.getByTestId("language-switcher");
  await expect(switcher).toHaveCount(1);
  await switcher.selectOption("fr");
  await expect(page).toHaveURL(/\/fr\/pricing\?source=language-test#language-test$/);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("fr");
  expect(await page.evaluate(() => document.head.innerHTML)).toContain('hreflang="x-default"');
  await switcher.selectOption("de");
  await expect(page).toHaveURL(/\/de\/pricing\?source=language-test#language-test$/);
  await switcher.selectOption("en");
  await expect(page).toHaveURL(/\/pricing\?source=language-test#language-test$/);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("en");
});

test("language switch preserves the home page and login parameters", async ({ page }) => {
  await page.goto("/");
  const switcher = page.getByTestId("language-switcher");
  await expect(switcher).toHaveCount(1);
  await switcher.selectOption("es");
  await expect(page).toHaveURL(/\/es$/);
  await switcher.selectOption("en");
  await expect(page).toHaveURL(/localhost:3000\/$/);

  await page.goto("/login?next=%2Fdashboard&email=test%40example.com");
  await expect(switcher).toHaveCount(1);
  await switcher.selectOption("de");
  await expect(page).toHaveURL(/\/de\/login\?next=%2Fdashboard&email=test%40example.com$/);
  await switcher.selectOption("en");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard&email=test%40example.com$/);
});
