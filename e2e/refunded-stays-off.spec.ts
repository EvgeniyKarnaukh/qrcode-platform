import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { buyCode, localDb, scan, sendStripeEvent, signInBuyer, uniqueEmail } from "./helpers";

/** C-16 F04 and F07: a code whose money went back is not turned on again by another part of the site. */

const userIdOf = async (email: string) =>
  (await localDb().auth.admin.listUsers({ perPage: 1000 })).data.users.find((user) => user.email === email)!.id;

test("ending an abuse pause does not turn on a code that is disputed or refunded", async ({ page, request, context }, info) => {
  const db = localDb();
  const slug = await buyCode(page, "https://example.com/paused", uniqueEmail(`paused-${info.project.name}`));
  const { data: code } = await db.from("codes").select("id, orders(stripe_payment_intent_id)").eq("slug", slug).single();
  const payment = code!.orders[0].stripe_payment_intent_id as string;
  const statusNow = async () => (await db.from("codes").select("status").eq("id", code!.id).single()).data!.status;

  const admin = uniqueEmail(`moderator-${info.project.name}`);
  await signInBuyer(context, admin);
  expect((await db.from("admin_members").insert({ user_id: await userIdOf(admin) })).error).toBeNull();
  const press = async (button: string) => {
    await page.goto(`/admin/codes/${code!.id}`);
    await page.getByTestId(button === "Pause code" ? "admin-code-pause" : "admin-code-restore").click();
    const form = page.getByTestId("admin-code-sheet").locator("form");
    await form.locator('input[name="note"]').fill("e2e");
    await form.getByTestId("admin-action-confirm").click();
  };

  await press("Pause code");
  await expect(page).toHaveURL(/notice=/);
  expect(await statusNow()).toBe("blocked");
  const dispute = { id: "dp_1", object: "dispute", payment_intent: payment, status: "needs_response" };
  expect((await sendStripeEvent(request, "charge.dispute.created", dispute)).status()).toBe(200);
  expect(await statusNow()).toBe("blocked");

  await press("Restore code");
  await expect(page).toHaveURL(/notice=restored-unpaid/);
  await expect(page.getByText("Pause ended, but the payment for this code")).toBeVisible();
  expect(await statusNow()).toBe("disputed");
  expect((await scan(request, `/qr/${slug}`)).status).toBe(410);

  // A refund during a pause ends the pause for good.
  await db.from("codes").update({ status: "blocked" }).eq("id", code!.id);
  expect((await sendStripeEvent(request, "charge.refunded", { object: "charge", refunded: true, payment_intent: payment })).status()).toBe(200);
  expect(await statusNow()).toBe("refunded");
});

test("a half-made code is finished by the dashboard only while its pack is paid", async ({ page, request, context }, info) => {
  const db = localDb();
  const email = uniqueEmail(`half-made-${info.project.name}`);
  await signInBuyer(context, email);
  const userId = await userIdOf(email);
  const payment = `pi_${randomUUID()}`;
  const order = await db.from("orders").insert({
    sku: "pack_10", status: "paid", user_id: userId, stripe_payment_intent_id: payment,
  }).select("id").single();
  expect(order.error).toBeNull();
  const grant = await db.from("credit_ledger").insert({ user_id: userId, order_id: order.data!.id, delta: 10, reason: "pack_purchase" });
  expect(grant.error).toBeNull();

  // The credit is taken and the request ends there: the code was never turned on.
  const cutOff = async () => {
    const code = await db.from("codes").insert({
      slug: randomUUID().replaceAll("-", "").slice(0, 8), destination: "https://example.com/half-made", batch_id: randomUUID(), batch_position: 1,
    }).select("id, slug, status").single();
    expect(code.error).toBeNull();
    expect(code.data!.status).toBe("pending_payment");
    expect((await db.rpc("billing_spend_credits", { p_user: userId, p_code_ids: [code.data!.id] })).data).toBe(true);
    return code.data!;
  };
  const statusOf = async (id: string) => (await db.from("codes").select("status").eq("id", id).single()).data!.status;

  const paid = await cutOff();
  await page.goto("/dashboard");
  await expect.poll(() => statusOf(paid.id)).toBe("active");

  const unpaid = await cutOff();
  expect((await sendStripeEvent(request, "charge.refunded", { object: "charge", refunded: true, payment_intent: payment })).status()).toBe(200);
  expect(await statusOf(paid.id)).toBe("refunded");
  await page.goto("/dashboard");
  await expect(page.locator("main")).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(await statusOf(unpaid.id)).toBe("pending_payment");
  expect((await scan(request, `/qr/${unpaid.slug}`)).status).not.toBe(302);
});
