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

test("the cookie question is there before the scripts, and an early answer counts", async ({ page, context }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/_next/static/chunks/*.js", async (route) => { await held; await route.continue(); });
  await page.goto("/login", { waitUntil: "commit" });
  await expect(page.getByTestId("cookie-banner")).toBeVisible();
  await page.getByTestId("cookie-reject").click();
  expect((await context.cookies()).some(({ name }) => name === "ltqr_consent")).toBe(false);
  release();
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  expect((await context.cookies()).some(({ name }) => name === "ltqr_consent")).toBe(true);
  await page.reload();
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the cookie question stays hidden because nothing could save an answer", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByTestId("login-submit")).toBeVisible();
    await expect(page.getByTestId("cookie-banner")).toBeHidden();
  });
});
