import { openSubscriptionSheet } from "./helpers";
import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { localDb, page$, scan, signInBuyer, uniqueEmail } from "./helpers";

/** Cancelling a contract on the site (Consumer Rights Act 2022, s. 115A; ADR 0016). */

const FAKE_STRIPE = "http://localhost:12111";
const DAY = 86_400_000;

async function capture(page: Page, name: string) {
  // The cookie bar would cover the buttons at the bottom.
  const cookies = page.getByTestId("cookie-reject");
  if (await cookies.isVisible().catch(() => false)) await cookies.click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} fits the screen`).toBe(true);
  // Next streams the <title> after the page body, so axe could run before it arrives. A page without a title still fails here.
  await expect(page).toHaveTitle(/\S/);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()).violations, name).toEqual([]);
  await test.info().attach(name, { body: await page.screenshot(), contentType: "image/png" });
}

const refundsOf = async (request: APIRequestContext, payment: string) =>
  ((await (await request.get(`${FAKE_STRIPE}/v1/refunds?payment_intent=${payment}`)).json()) as { data: { amount: number }[] }).data.map((r) => r.amount);

const emailTo = async (request: APIRequestContext, to: string) =>
  (await (await request.get(`${FAKE_STRIPE}/__emails/latest?to=${encodeURIComponent(to)}&kind=cancellation`)).json()) as { subject: string; text: string };

/** A yearly Business plan bought `days` ago, with some of its 24 credits already turned into codes. */
async function buyPlan(page: Page, email: string, days: number, used: number) {
  await page.goto("/pricing");
  await openSubscriptionSheet(page, "business");
  await page.getByTestId("subscription-consent-business").check();
  await page.getByTestId("subscribe-business").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toBeVisible();
  const db = localDb();
  const userId = (await db.rpc("billing_user_id_by_email", { p_email: email })).data as string;
  const plan = await db.from("subscriptions").select("id").eq("user_id", userId).single();
  const payment = `pi_e2e_${randomUUID()}`;
  const invoice = await db.from("subscription_invoices").insert({
    subscription_id: plan.data!.id, user_id: userId, stripe_invoice_id: `in_${randomUUID()}`, stripe_payment_intent_id: payment, plan: "business",
    period: "yearly", amount_paid: 29000, currency: "eur", codes_included: 24, livemode: false, paid_at: new Date(Date.now() - days * DAY - 60_000).toISOString(),
  }).select("id").single();
  expect(invoice.error).toBeNull();
  const slugs = await fillCredits(userId, { subscription_invoice_id: invoice.data!.id }, "subscription_included", 24, used);
  return { db, userId, payment, slugs };
}

/** Adds a paid pack or invoice to the ledger and makes some codes from it. */
async function fillCredits(userId: string, source: Record<string, string>, reason: string, credits: number, used: number) {
  expect((await localDb().from("credit_ledger").insert({ user_id: userId, ...source, reason, delta: credits })).error).toBeNull();
  return used ? makeCodes(userId, used) : [];
}

/** Makes codes from the credits that are there. */
async function makeCodes(userId: string, count: number) {
  const db = localDb();
  const slugs = Array.from({ length: count }, () => randomUUID().replace(/-/g, "").slice(0, 8));
  const codes = await db.from("codes").insert(slugs.map((slug) => ({
    owner_id: userId, slug, destination: "https://example.com/keep", status: "active", paid_at: new Date().toISOString(),
  }))).select("id");
  expect(codes.error).toBeNull();
  expect((await db.rpc("billing_spend_credits", { p_user: userId, p_code_ids: codes.data!.map((c) => c.id) })).data).toBe(true);
  return slugs;
}

const balance = async (userId: string) => (await localDb().rpc("billing_credit_balance", { p_user: userId })).data;

test("a plan within 14 days: money back for what was not used, codes keep working", async ({ page, context, request }, info) => {
  test.setTimeout(120_000);
  const email = uniqueEmail(`cancel-plan-${info.project.name}`);
  const { userId, payment, slugs, db } = await buyPlan(page, email, 3, 2);
  await signInBuyer(context, email);
  if (info.project.name === "mobile") await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(page$("/dashboard/plan"));
  await expect(page.getByTestId("plan-page")).toHaveAttribute("data-ends", "false");
  await expect(page.getByTestId("cancel-contract")).toBeVisible();
  await capture(page, "plan");
  await page.getByTestId("cancel-contract").click();
  await expect(page.getByTestId("cancel-period")).toBeVisible();
  await capture(page, "when");
  await page.getByTestId("cancel-now").click();
  // The example of Terms section 5: 2 of 24 codes is more than 3 of 365 days.
  await expect(page.getByTestId("cancel-sum")).toHaveAttribute("data-refund", "26583");
  await expect(page.getByTestId("cancel-email")).toHaveValue(email);
  await capture(page, "money-back");

  // A name with a link never goes into an email we send.
  await page.getByTestId("cancel-name").fill("www.bad.example");
  await page.getByTestId("confirm-cancellation").click();
  await expect(page.getByTestId("cancel-error")).toBeVisible();
  expect(await refundsOf(request, payment)).toEqual([]);

  // A code made in another tab changes the sum: the new one is shown before anything happens.
  const [extra] = await makeCodes(userId, 1);
  await page.getByTestId("cancel-name").fill("Anna Doyle");
  await page.getByTestId("confirm-cancellation").click();
  await expect(page.getByTestId("cancel-sum")).toHaveAttribute("data-refund", String(29000 - 3625));
  await expect(page.getByTestId("cancel-error")).toBeVisible();
  expect(await refundsOf(request, payment)).toEqual([]);

  await expect(page.getByTestId("cancel-name")).toHaveValue("Anna Doyle");
  await page.getByTestId("confirm-cancellation").click();
  await expect(page.getByTestId("contract-cancelled")).toHaveAttribute("data-kind", "plan");
  await capture(page, "cancelled");
  expect(await refundsOf(request, payment)).toEqual([25375]);
  expect(await balance(userId)).toBe(0);
  const saved = await db.from("cancellations").select("status, refunded, name, email_sent_at").eq("user_id", userId).single();
  expect(saved.data).toMatchObject({ status: "done", refunded: 25375, name: "Anna Doyle", email_sent_at: expect.any(String) });
  const mail = await emailTo(request, email);
  expect(mail.subject).toContain("253.75");
  expect(mail.text).toContain("Anna Doyle");
  for (const slug of [...slugs, extra]) expect(await scan(request, `/qr/${slug}`)).toMatchObject({ location: "https://example.com/keep" });

  // The plan is over, and there is nothing left to cancel.
  await page.goto(page$("/dashboard/plan"));
  await expect(page.getByTestId("plan-page")).toHaveAttribute("data-status", "canceled");
  await expect(page.getByTestId("cancel-contract")).toHaveCount(0);
});

test("a plan after 14 days: it ends with its period, and can be kept", async ({ page, context, request }, info) => {
  test.setTimeout(120_000);
  const email = uniqueEmail(`end-plan-${info.project.name}`);
  const { userId, payment } = await buyPlan(page, email, 30, 0);
  await signInBuyer(context, email);
  if (info.project.name === "mobile") await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(page$("/dashboard/plan"));
  await page.getByTestId("cancel-contract").click();
  await expect(page.getByTestId("confirm-cancellation")).toBeVisible();
  await expect(page.getByTestId("cancel-sum")).toHaveCount(0);
  await capture(page, "end");
  await page.getByTestId("confirm-cancellation").click();
  await expect(page.getByTestId("contract-cancelled")).toHaveAttribute("data-kind", "plan_end");
  await capture(page, "ended");
  expect((await emailTo(request, email)).subject).toBeTruthy();

  await page.goto(page$("/dashboard/plan"));
  await expect(page.getByTestId("plan-page")).toHaveAttribute("data-ends", "true");
  await expect(page.getByTestId("plan-page")).toHaveAttribute("data-status", "active");
  await capture(page, "plan-ending");
  await page.getByTestId("keep-plan").click();
  await expect(page.getByTestId("plan-page")).toHaveAttribute("data-ends", "false");
  // The daily job does not end it again.
  await localDb().from("cancellations").update({ created_at: new Date(Date.now() - DAY).toISOString() }).eq("user_id", userId);
  const cron = await request.get("/api/cron/cancellations", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  expect(cron.ok()).toBe(true);
  await page.reload();
  await expect(page.getByTestId("plan-page")).toHaveAttribute("data-ends", "false");
  expect(await refundsOf(request, payment)).toEqual([]);
  expect(await balance(userId)).toBe(24);
});

test("a pack: the receipt has the button, and unused codes are paid back once", async ({ page, context, request }, info) => {
  test.setTimeout(120_000);
  const email = uniqueEmail(`cancel-pack-${info.project.name}`);
  await signInBuyer(context, email);
  const db = localDb();
  const userId = (await db.rpc("billing_user_id_by_email", { p_email: email })).data as string;
  const payment = `pi_e2e_${randomUUID()}`;
  const order = await db.from("orders").insert({
    user_id: userId, email, sku: "pack_10", quantity: 10, status: "paid", amount_total: 19900, currency: "eur", livemode: false,
    stripe_payment_intent_id: payment, paid_at: new Date(Date.now() - 5 * DAY).toISOString(),
  }).select("id").single();
  expect(order.error).toBeNull();
  const slugs = await fillCredits(userId, { order_id: order.data!.id }, "pack_purchase", 10, 3);
  if (info.project.name === "mobile") await page.setViewportSize({ width: 360, height: 800 });
  const receipt = page$(`/dashboard/receipts/${order.data!.id}`);
  await page.goto(receipt);
  await page.getByTestId("cancel-contract").scrollIntoViewIfNeeded();
  await capture(page, "receipt");
  await page.getByTestId("cancel-contract").click();
  await expect(page.getByTestId("cancel-sum")).toHaveAttribute("data-refund", "13930");
  await page.getByTestId("cancel-name").fill("Anna Doyle");
  await capture(page, "pack-money-back");
  await page.getByTestId("confirm-cancellation").click();
  await expect(page.getByTestId("contract-cancelled")).toHaveAttribute("data-kind", "pack");
  expect(await refundsOf(request, payment)).toEqual([13930]);
  expect(await balance(userId)).toBe(0);
  expect(await scan(request, `/qr/${slugs[0]}`)).toMatchObject({ location: "https://example.com/keep" });
  await page.goto(receipt);
  await expect(page.getByTestId("pack-cancelled")).toBeVisible();
  await expect(page.getByTestId("cancel-contract")).toHaveCount(0);

  // Someone else can neither see nor cancel it.
  await context.clearCookies();
  await signInBuyer(context, uniqueEmail("stranger"));
  await page.goto(`${receipt}/cancel`);
  await expect(page.getByTestId("cancel-sum")).toHaveCount(0);
  await expect(page.getByTestId("confirm-cancellation")).toHaveCount(0);
});

test("without signing in: the statement is confirmed, and an admin returns the money", async ({ page, context, request }, info) => {
  test.setTimeout(150_000);
  const email = uniqueEmail(`cancel-guest-${info.project.name}`);
  const { payment, userId, db } = await buyPlan(page, email, 3, 0);
  if (info.project.name === "mobile") await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(page$("/"));
  await page.getByTestId("footer-cancel").click();
  await expect(page.getByTestId("cancel-continue")).toBeVisible();
  await capture(page, "guest-form");
  await page.getByTestId("cancel-continue").click();
  await expect(page.getByTestId("cancel-error")).toBeVisible();
  await page.getByTestId("cancel-name").fill("Anna Doyle");
  await page.getByTestId("cancel-email").fill(email);
  await page.getByTestId("cancel-what").selectOption("business");
  await page.getByTestId("cancel-continue").click();
  await expect(page.getByTestId("cancel-check")).toContainText(email);
  await capture(page, "guest-check");
  await page.getByTestId("confirm-cancellation").click();
  await expect(page.getByTestId("cancel-received")).toContainText(email);
  await capture(page, "guest-received");
  expect((await emailTo(request, email)).text).toContain("Anna Doyle");
  // Anyone could have typed this address: nothing happens to the plan until an admin has looked.
  expect(await refundsOf(request, payment)).toEqual([]);
  const sent = await db.from("cancellations").select("id, submitted_at").eq("email", email).eq("kind", "request").single();
  expect(sent.error).toBeNull();

  const adminEmail = uniqueEmail(`cancel-admin-${info.project.name}`);
  await signInBuyer(context, adminEmail);
  const admin = await db.rpc("billing_user_id_by_email", { p_email: adminEmail });
  expect((await db.from("admin_members").insert({ user_id: admin.data })).error).toBeNull();
  await page.goto("/admin/cancellations");
  await capture(page, "admin-list");
  await page.getByTestId(`admin-row-${sent.data!.id}`).getByTestId("admin-link").click();
  await expect(page.getByTestId("admin-cancel-email")).toHaveText(email);
  await capture(page, "admin-request");
  await page.getByTestId("admin-cancel-refund").click();
  await page.getByTestId("admin-action-confirm").click();
  await expect(page.getByTestId("admin-cancel-notice")).toBeVisible();
  await expect(page.getByTestId(`admin-cancellation-${sent.data!.id}`)).toHaveAttribute("data-status", "done");
  // 3 of 365 days, judged at the time of the statement.
  expect(await refundsOf(request, payment)).toEqual([29000 - 238]);
  expect(await balance(userId)).toBe(0);
  const made = await db.from("cancellations").select("submitted_at, request_id").eq("user_id", userId).eq("kind", "plan").single();
  expect(made.data).toEqual({ submitted_at: sent.data!.submitted_at, request_id: sent.data!.id });
});

test("every language fits a small phone", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "The layout of a phone");
  test.setTimeout(120_000);
  const email = uniqueEmail("cancel-languages");
  await buyPlan(page, email, 3, 2);
  await signInBuyer(context, email);
  await page.setViewportSize({ width: 360, height: 800 });
  for (const lang of ["en", "de", "fr", "es", "it", "pt", "nl", "pl", "uk", "tr"]) {
    const at = (path: string) => (lang === "en" ? path : `/${lang}${path}`);
    for (const [path, marker] of [
      ["/dashboard/plan", "cancel-contract"],
      ["/dashboard/plan/cancel", "cancel-now"],
      ["/dashboard/plan/cancel?end=now", "confirm-cancellation"],
      ["/dashboard/plan/cancel?end=period", "confirm-cancellation"],
      ["/cancel", "cancel-continue"],
    ]) {
      await page.goto(at(path));
      await expect(page.getByTestId(marker)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), at(path)).toBe(true);
    }
  }
});
