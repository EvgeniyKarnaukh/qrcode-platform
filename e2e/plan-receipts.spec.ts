import { expect, test } from "@playwright/test";
import { signInBuyer } from "./helpers";
import { businessBuyer, captureC27, dismissCookies } from "./new-look-c27-helpers";

const FAKE_STRIPE = "http://localhost:12111";

test("Receipts: every payment for a plan is listed and opens its invoice, only for its buyer", async ({ page, request, context }, info) => {
  test.setTimeout(150_000);
  const { db, email, id } = await businessBuyer();
  const sub = await db.from("subscriptions").select("id").eq("user_id", id).single();
  const link = `in_link_${id}`, own = `in_own_${id}`;
  const payment = (stripeId: string, paidAt: string, more: object = {}) => ({
    subscription_id: sub.data!.id, user_id: id, stripe_invoice_id: stripeId, plan: "business", period: "yearly",
    amount_paid: 29000, currency: "eur", livemode: false, status: "paid", paid_at: paidAt, ...more,
  });
  // businessBuyer made one invoice of €0: it is not a purchase and stays off the list.
  const rows = await db.from("subscription_invoices").insert([
    payment(own, "2026-10-01T10:00:00Z", { period: "monthly", amount_paid: 2900 }),
    payment(`in_gone_${id}`, "2026-11-01T10:00:00Z", { period: "monthly", amount_paid: 2900, status: "refunded" }),
    payment(link, "2026-12-01T10:00:00Z", { plan: "agency", amount_paid: 99000 }),
  ]);
  expect(rows.error).toBeNull();
  for (const [invoice, issuer] of [[link, "stripe"], [own, "self"]]) {
    expect((await request.post(`${FAKE_STRIPE}/__invoices`, { data: { id: invoice, issuer } })).ok()).toBe(true);
  }

  await signInBuyer(context, email);
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.goto("/dashboard/receipts");
  const list = page.getByTestId("receipt-row");
  await expect(list).toHaveCount(3);
  // Newest first.
  await expect(list.nth(0)).toHaveAttribute("data-plan", "agency");
  await expect(list.nth(0)).toContainText("990");
  await expect(list.nth(2)).toContainText("29");
  await dismissCookies(page);
  await captureC27(page, "plan-receipts-list");

  const receipt = page.getByTestId("plan-receipt"), invoice = page.getByTestId("plan-invoice");
  await list.nth(0).getByTestId("receipt-open").click();
  await expect(receipt).toHaveAttribute("data-seller", "link");
  await expect(invoice).toHaveAttribute("href", new RegExp(`/invoice/${link}$`));
  await captureC27(page, "plan-receipt-link");
  const path = new URL(page.url()).pathname;

  for (const lang of ["de", "uk"]) {
    await page.goto(`/${lang}/dashboard/receipts`);
    await expect(list).toHaveCount(3);
    await captureC27(page, `plan-receipts-list-${lang}`);
  }

  // Sold by us: Link is not named.
  await page.goto("/dashboard/receipts");
  await list.nth(2).getByTestId("receipt-open").click();
  await expect(receipt).toHaveAttribute("data-seller", "axion");
  await expect(invoice).toHaveAttribute("href", new RegExp(`/invoice/${own}$`));

  // Stripe does not know this one: the payment is still shown, without a button.
  await page.goto("/dashboard/receipts");
  await list.nth(1).getByTestId("receipt-open").click();
  await expect(receipt).toHaveAttribute("data-seller", "unknown");
  await expect(page.getByTestId("plan-invoice-missing")).toBeVisible();
  await expect(invoice).toHaveCount(0);

  // Another account cannot open it.
  const other = await businessBuyer();
  await context.clearCookies();
  await signInBuyer(context, other.email);
  await page.goto("/dashboard/receipts");
  await expect(page.getByTestId("receipt-row")).toHaveCount(0);
  await page.goto(path);
  await expect(page.getByTestId("receipt-not-found")).toBeVisible();
  await expect(receipt).toHaveCount(0);
});
