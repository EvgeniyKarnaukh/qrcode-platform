import { expect, test } from "@playwright/test";
import { buyCode, localDb, scan, sendStripeEvent, setPayment, startCodeCheckout, uniqueEmail } from "./helpers";

/** C-16 F01, F03 and F10 against real webhooks, a real database and the fake Stripe. */

const FAKE_STRIPE = "http://localhost:12111";

async function orderOf(slug: string) {
  const { data } = await localDb().from("codes").select("id, status, orders(status, stripe_payment_intent_id)").eq("slug", slug).single();
  const [order] = data!.orders;
  return { codeId: data!.id as string, code: data!.status as string, order: order.status as string, payment: order.stripe_payment_intent_id as string };
}

test("a late dispute event does not stop a code whose dispute was won", async ({ page, request }, info) => {
  const destination = `https://example.com/dispute-${Date.now()}`;
  const slug = await buyCode(page, destination, uniqueEmail(`dispute-${info.project.name}`));
  const { payment } = await orderOf(slug);
  const event = (type: string, status: string, options = {}) =>
    sendStripeEvent(request, `charge.dispute.${type}`, { id: "dp_1", object: "dispute", payment_intent: payment, status }, options);

  expect((await event("created", "needs_response")).status()).toBe(200);
  expect((await scan(request, `/qr/${slug}`)).status).toBe(410);
  expect((await event("closed", "won")).status()).toBe(200);
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });

  expect((await event("created", "needs_response", { late: true })).status()).toBe(200);
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });
  expect(await orderOf(slug)).toMatchObject({ code: "active", order: "paid" });
});

test("a refund delivered before the payment leaves no working code", async ({ page, request }, info) => {
  const sessionId = await startCodeCheckout(page, `https://example.com/early-refund-${Date.now()}`);
  // Pays without coming back to the site.
  const paid = await request.post(`${FAKE_STRIPE}/pay/${sessionId}`, { form: { email: uniqueEmail(`early-${info.project.name}`) }, maxRedirects: 0 });
  expect(paid.status()).toBe(303);
  const session = await (await request.get(`${FAKE_STRIPE}/__sessions/by-id?id=${sessionId}`)).json();
  const { data: code } = await localDb().from("codes").select("slug, status").eq("id", session.metadata.code_id).single();
  expect(code!.status).toBe("pending_payment");

  expect((await sendStripeEvent(request, "charge.refunded", { object: "charge", refunded: true, payment_intent: session.payment_intent })).status()).toBe(200);
  expect((await sendStripeEvent(request, "checkout.session.completed", { id: sessionId, object: "checkout.session", mode: "payment" })).status()).toBe(200);
  expect(await orderOf(code!.slug)).toMatchObject({ code: "refunded", order: "refunded" });
  expect((await scan(request, `/qr/${code!.slug}`)).status).toBe(410);
});

test("the old success page does not show a code that moved to another account", async ({ page }, info) => {
  const slug = await buyCode(page, "https://example.com/first-owner", uniqueEmail(`sender-${info.project.name}`));
  const successUrl = page.url();
  const db = localDb();
  const { data: recipient } = await db.auth.admin.createUser({ email: uniqueEmail(`recipient-${info.project.name}`) });
  const target = "https://example.org/recipient-private-target";
  await db.from("codes").update({ owner_id: recipient.user!.id, destination: target }).eq("slug", slug);

  await page.goto(successUrl);
  await expect(page.getByTestId("done-unavailable")).toBeVisible();
  await expect(page.getByTestId("code-ready")).toHaveCount(0);
  expect(await page.content()).not.toContain("recipient-private-target");
});

test("the success page of a refunded code no longer offers it", async ({ page, request }, info) => {
  const slug = await buyCode(page, "https://example.com/refunded", uniqueEmail(`refunded-${info.project.name}`));
  // Refunded at Stripe, and its event is lost: opening the page is enough to notice.
  await setPayment(request, (await orderOf(slug)).payment, { refunded: true });
  await page.reload();
  await expect(page.getByTestId("done-unavailable")).toBeVisible();
  expect((await scan(request, `/qr/${slug}`)).status).toBe(410);
});
