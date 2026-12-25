import { expect, test } from "@playwright/test";
import { localDb, signInBuyer, uniqueEmail } from "./helpers";

test("a credit makes a code without a consent box; paying by card still asks for it", async ({ page, context }) => {
  const db = localDb();
  const email = uniqueEmail("credit");
  const user = await db.auth.admin.createUser({ email, email_confirm: true });
  expect(user.error).toBeNull();
  const ownerId = user.data.user!.id;
  const order = await db.from("orders").insert({ user_id: ownerId, sku: "pack_10", quantity: 10, status: "paid" }).select("id").single();
  expect(order.error).toBeNull();
  expect((await db.from("credit_ledger").insert({ user_id: ownerId, order_id: order.data!.id, reason: "pack_purchase", delta: 10 })).error).toBeNull();
  await signInBuyer(context, email);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/create");
  await page.getByTestId("cookie-reject").click();
  await page.getByTestId("create-destination").fill("https://example.com/menu");
  const consent = page.getByTestId("create-consent");
  await expect(consent).toBeHidden();

  // Card payment waits behind one row; without the tick it explains what is missing and stays open.
  await page.getByTestId("create-pay-instead").click();
  await expect(consent).toBeVisible();
  await expect(consent).not.toBeChecked();
  await expect(page.getByTestId("create-accept").getByRole("link")).toHaveCount(2);
  await page.getByTestId("create-checkout").click();
  await expect(consent).toHaveAttribute("aria-invalid", "true");
  await expect(consent).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByTestId("create-use-credit").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByTestId("code-card")).toHaveCount(1);
});
