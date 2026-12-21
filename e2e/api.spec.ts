import { expect, test } from "@playwright/test";
import { page$ } from "./helpers";

test("API v1 refuses requests without a valid key, with a JSON error", async ({ request }) => {
  const none = await request.get("/api/v1/codes");
  expect(none.status()).toBe(401);
  expect((await none.json()).error.code).toBe("unauthorized");
  const fake = await request.get("/api/v1/account", { headers: { Authorization: `Bearer ltqr_sk_${"x".repeat(43)}` } });
  expect(fake.status()).toBe(401);
});

test("OpenAPI description and docs page are public", async ({ request, page }) => {
  const spec = await request.get("/api/v1/openapi.json");
  expect(spec.ok()).toBe(true);
  expect((await spec.json()).openapi).toBe("3.1.0");
  await page.goto(page$("/developers"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
