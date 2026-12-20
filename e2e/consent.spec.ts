import { expect, test } from "@playwright/test";

test("rejecting cookies prevents Google Ads requests and settings can be reopened", async ({ page }) => {
  const googleRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).hostname === "www.googletagmanager.com") googleRequests.push(request.url());
  });
  await page.goto("/");
  await page.getByTestId("cookie-reject").click();
  await page.reload();
  await expect(page.getByTestId("cookie-reject")).toHaveCount(0);
  await page.getByTestId("cookie-settings").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(googleRequests).toEqual([]);
});
