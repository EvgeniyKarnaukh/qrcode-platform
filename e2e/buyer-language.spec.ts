import { expect, test } from "@playwright/test";
import { signInLinkFor, uniqueEmail } from "./helpers";

/** A buyer who chose a language keeps it: errors, payment, sign-in, dashboard, sign-out. */
test("a Ukrainian buyer stays in Ukrainian from the first error to sign-out", async ({ page, request }, info) => {
  test.slow();
  const email = uniqueEmail(`language-${info.project.name}`);
  await page.goto("/uk/create");
  const destination = page.locator('input[name="destination"]');
  const submit = page.locator('main form button[type="submit"]');
  await destination.fill("yourcafe");
  await page.locator('input[name="consent"]').check();
  await submit.click();
  await expect(page.locator("#destination-help")).toContainText("Введіть повну адресу");
  // One mistake in the link must not untick the consent box.
  await expect(page.locator('input[name="consent"]')).toBeChecked();
  await destination.fill("https://example.com/menu");
  await submit.click();

  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("code-ready")).toBeVisible();
  await expect(page.getByTestId("download-png")).toHaveText("Завантажити PNG");
  await page.getByTestId("open-dashboard").click();
  await expect(page.getByTestId("login-email")).toHaveCount(1);
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("login-sent")).toBeVisible();
  await page.goto(await signInLinkFor(request, email));
  await expect(page).toHaveURL(/\/uk\/dashboard/);

  const card = page.getByTestId("code-card");
  await card.getByTestId("edit-code").click();
  await card.getByTestId("code-destination").fill("http://example.com");
  await card.getByTestId("save-code").click();
  await expect(card.getByTestId("save-status")).toContainText("Використайте захищену адресу");
  await page.locator('form[action^="/auth/sign-out"] button').click();
  await expect(page).toHaveURL(/\/uk$/);

  await page.goto("/uk/create?canceled=1");
  await expect(page.locator("main")).toContainText("Оплату скасовано");
  await page.goto(`/auth/callback?next=${encodeURIComponent("/uk/dashboard")}`);
  await expect(page).toHaveURL(/\/uk\/login\?error=link/);
});

test("prices fit on tablets and long headings on small phones", async ({ page }) => {
  for (const [width, path] of [[768, "/uk/pricing"], [820, "/pl/pricing"], [768, "/nl/pricing"], [320, "/de/phone-qr-code-generator"], [320, "/de/qr-code-for-events"]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${path} at ${width}`).toBe(true);
  }
});
