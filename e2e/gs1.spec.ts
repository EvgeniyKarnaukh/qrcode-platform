import { expect, test } from "@playwright/test";

test("GS1 generator builds a Digital Link on the customer's own domain", async ({ page }) => {
  await page.goto("/gs1-digital-link-generator");
  const gtin = page.getByTestId("gs1-gtin");
  const website = page.getByTestId("gs1-website");
  const link = page.getByTestId("gs1-link");

  // A typo in the last digit: a reason is shown and there is nothing to download.
  await gtin.fill("9520123456789");
  await website.fill("brand.example");
  await expect(gtin).toHaveAttribute("aria-invalid", "true");
  await expect(link).toHaveCount(0);

  await gtin.fill("9520 1234 56788");
  await expect(gtin).toHaveAttribute("aria-invalid", "false");
  await expect(link).toHaveText("https://brand.example/01/09520123456788");

  await page.getByTestId("gs1-more").click();
  await page.getByTestId("gs1-batch").fill("L/7");
  await page.getByTestId("gs1-serial").fill("42");
  await page.getByTestId("gs1-expiry").fill("2027-12-31");
  await expect(link).toHaveText("https://brand.example/01/09520123456788/10/L%2F7/21/42?17=271231");

  // Only the domain belongs in the link.
  await website.fill("https://brand.example/shop");
  await website.blur();
  await expect(website).toHaveAttribute("aria-invalid", "true");
  await expect(link).toHaveCount(0);
});
