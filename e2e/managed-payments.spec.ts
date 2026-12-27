import { openSubscriptionSheet } from "./helpers";
import { expect, test } from "@playwright/test";
import { page$, scan, sendStripeEvent, signInBuyer, uniqueEmail } from "./helpers";
import { captureC27, dismissCookies } from "./new-look-c27-helpers";
import { openAccountMenu } from "./helpers";

/**
 * Purchases sold by Link through Stripe Managed Payments (ADR 0014). The fake Stripe turns an open
 * session into a managed one, as the real one is when STRIPE_MANAGED_PAYMENTS is on.
 */
const FAKE_STRIPE = "http://localhost:12111";

test("a code sold by Link: no VAT receipt of ours, Link's invoice in the dashboard, a refund stops it", async ({ page, request, context }, info) => {
  const email = uniqueEmail(`link-${info.project.name}`);
  const destination = `https://example.com/link-${Date.now()}`;
  await page.goto(page$("/create"));
  await page.locator('input[name="destination"]').fill(destination);
  await page.locator('input[name="consent"]').check();
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByTestId("fake-email")).toBeVisible();
  const sessionId = new URL(page.url()).pathname.split("/").pop()!;
  const managed = await request.post(`${FAKE_STRIPE}/__sessions/managed?id=${encodeURIComponent(sessionId)}`);
  expect(managed.ok()).toBe(true);
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  const slug = (await page.getByTestId("code-ready").getAttribute("data-slug"))!;
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });

  // The webhook runs the confirmation for an order without a receipt number.
  const completed = await sendStripeEvent(request, "checkout.session.completed", { id: sessionId, object: "checkout.session", mode: "payment" });
  expect(completed.status()).toBe(200);

  await signInBuyer(context, email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:800});
  await page.goto(page$("/dashboard/receipts"));
  const row = page.getByTestId("receipt-row");
  await expect(row).toHaveCount(1);
  await expect(row).toHaveAttribute("data-seller", "link");
  await row.getByTestId("receipt-open").click();
  await expect(page.getByTestId("link-receipt")).toBeVisible();
  await expect(page.getByTestId("link-invoice")).toHaveAttribute("href", /\/invoice\/in_e2e_/);
  await dismissCookies(page);
  await captureC27(page,"receipt-link");

  const session = await (await request.get(`${FAKE_STRIPE}/__sessions/by-id?id=${encodeURIComponent(sessionId)}`)).json();
  const refund = await sendStripeEvent(request, "charge.refunded", { id: `ch_${Date.now()}`, object: "charge", refunded: true, payment_intent: session.payment_intent });
  expect(refund.status()).toBe(200);
  expect((await scan(request, `/qr/${slug}`)).status).toBe(410);
});

test("data deleted at Link: the plan ends, and the customer can subscribe again", async ({ page, request, context }, info) => {
  const email = uniqueEmail(`erased-${info.project.name}`);
  const subscribe = async () => {
    await page.goto(page$("/pricing"));
    await openSubscriptionSheet(page, "business");
    await page.getByTestId("subscription-consent-business").check();
    await page.getByTestId("subscribe-business").click();
    await expect(page.getByTestId("fake-email")).toBeVisible();
  };
  await subscribe();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toBeVisible();
  await signInBuyer(context, email);
  await page.goto(page$("/dashboard"));
  await openAccountMenu(page);
  await expect(page.getByTestId("subscription-card")).toHaveAttribute("data-status", "active");

  const erased = await (await request.post(`${FAKE_STRIPE}/__customers/erase?email=${encodeURIComponent(email)}`)).json();
  expect(erased.subscriptions).toHaveLength(1);
  const event = await sendStripeEvent(request, "customer.subscription.deleted", { id: erased.subscriptions[0], object: "subscription" });
  expect(event.status()).toBe(200);
  await page.goto(page$("/dashboard"));
  await openAccountMenu(page);
  await expect(page.locator('[data-testid="subscription-card"][data-status="active"]')).toHaveCount(0);

  // Not a portal for a customer that no longer exists, and not an error: a new checkout.
  await subscribe();
});
