import { expect, test } from "@playwright/test";

test("a long text with a logo asks to shorten it instead of breaking the page", async ({ page }) => {
  await page.goto("/");
  // The first click can land before the page is interactive.
  await expect(async () => {
    if (!(await page.getByTestId("kind-whatsapp").isVisible())) await page.getByTestId("kind-picker").click();
    await page.getByTestId("kind-whatsapp").click();
    await expect(page.getByTestId("whatsapp-phone")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByTestId("whatsapp-phone").fill("+353871234567");
  // 270 Cyrillic letters are about 1,600 bytes in a wa.me link: they fit without a logo, not with one.
  await page.getByTestId("whatsapp-message").fill("Привет".repeat(45));
  await page.getByTestId("free-print").click();
  await expect(page.getByTestId("download-pdf")).toBeEnabled();
  await page.getByTestId("free-print-close").click();

  await page.getByTestId("free-design").click();
  await page.getByTestId("style-logo").click();
  await page.getByTestId("free-design-close").click();
  await expect(page.getByTestId("too-long")).toContainText("with a logo");
  await page.getByTestId("free-print").click();
  await expect(page.getByTestId("download-pdf")).toBeDisabled();
  await page.getByTestId("free-print-close").click();

  await page.getByTestId("free-design").click();
  await page.getByTestId("style-classic").click();
  await page.getByTestId("free-design-close").click();
  await expect(page.getByTestId("too-long")).toHaveCount(0);
  await page.getByTestId("free-print").click();
  await expect(page.getByTestId("download-pdf")).toBeEnabled();
  await page.getByTestId("free-print-close").click();
});
