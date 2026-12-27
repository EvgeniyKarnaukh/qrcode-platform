import { expect, test } from "@playwright/test";
import { openDashboardCard, page$, signInLinkFor, uniqueEmail } from "./helpers";

/**
 * A paid code of a non-link type (ADR 0012): it opens a hosted page, and its content can be
 * changed after printing while the printed code stays the same.
 */
test("paid text code opens a hosted page and can be changed", async ({ page, request }, info) => {
  test.slow();
  const email = uniqueEmail(`text-${info.project.name}`);
  const first = `Table 4 Wi-Fi is upstairs ${Date.now()}`;
  const second = `Menu changed ${Date.now()}`;

  await page.goto(page$("/create"));
  await page.getByTestId("create-kind-picker").click();
  await page.getByTestId("create-kind-text").click();
  await page.locator("form textarea").first().fill(first);
  await page.locator('input[name="consent"]').check();
  await page.locator('form button[type="submit"]').last().click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  const ready = page.getByTestId("code-ready");
  await expect(ready).toBeVisible();
  const slug = (await ready.getAttribute("data-slug"))!;

  const scanned = await request.get(`/qr/${slug}`, { maxRedirects: 0 });
  expect(scanned.status()).toBe(200);
  expect(await scanned.text()).toContain(first);

  await page.getByTestId("open-dashboard").click();
  await page.locator('form button[type="submit"]').click();
  await page.goto(await signInLinkFor(request, email));
  const row = page.locator(`[data-testid="code-card"][data-slug="${slug}"]`);
  await expect(row).toBeVisible();
  const card = await openDashboardCard(row);
  await card.getByTestId("edit-code").click();
  await card.locator("textarea").fill(second);
  await card.getByTestId("save-code").click();
  await expect(card.getByTestId("code-page-status")).toHaveAttribute("data-state", "saved");

  const again = await request.get(`/qr/${slug}`, { maxRedirects: 0 });
  expect(again.status()).toBe(200);
  const html = await again.text();
  expect(html).toContain(second);
  expect(html).not.toContain(first);
});
