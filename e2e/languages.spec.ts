import { expect, test } from "@playwright/test";

test("language switch keeps the page and query, with unprefixed English", async ({ page }) => {
  await page.goto("/pricing?source=language-test");
  await page.getByTestId("language-switcher").first().selectOption("fr");
  await expect(page).toHaveURL(/\/fr\/pricing\?source=language-test$/);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("fr");
  expect(await page.evaluate(() => document.head.innerHTML)).toContain('hreflang="x-default"');
  await page.getByTestId("language-switcher").last().selectOption("en");
  await expect(page).toHaveURL(/\/pricing\?source=language-test$/);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("en");
});
