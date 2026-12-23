import { expect, test } from "@playwright/test";

// /login and /pricing are prerendered whole and read their address in the browser.
test("the sign-in page still uses the email, the target page and the error from its address", async ({ page }) => {
  await page.goto("/uk/login?error=link&email=anna%40example.com&next=%2Fdashboard%2Fbulk%3Fx%3D1");
  await expect(page.getByTestId("login-expired")).toBeVisible();
  await expect(page.getByTestId("login-email")).toHaveValue("anna@example.com");
  await expect(page.getByTestId("login-next")).toHaveValue("/uk/dashboard/bulk?x=1");
  await page.goto("/login");
  await expect(page.getByTestId("login-next")).toHaveValue("/dashboard");
  await expect(page.getByTestId("login-expired")).toHaveCount(0);
});

test("a canceled payment is still explained on the pricing page", async ({ page }) => {
  await page.goto("/pricing?canceled=1");
  await expect(page.getByTestId("canceled-notice")).toBeVisible();
  await page.goto("/pricing");
  await expect(page.getByTestId("canceled-notice")).toHaveCount(0);
});
