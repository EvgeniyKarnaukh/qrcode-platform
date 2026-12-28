import { expect, test } from "@playwright/test";
import { localDb, openSubscriptionSheet, uniqueEmail } from "./helpers";

test("pages opened by an agency's codes do not carry our name while the plan runs", async ({ page, request }, info) => {
  test.slow();
  const db = localDb();
  const email = uniqueEmail(`no-branding-${info.project.name}`);
  const owner = await db.auth.admin.createUser({ email, email_confirm: true });
  expect(owner.error).toBeNull();
  const ownerId = owner.data.user!.id;
  const slug = `plain-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const code = await db.from("codes").insert({
    owner_id: ownerId, slug, name: "Opening hours", content_type: "text", destination: "Open every day from 9 to 5",
    status: "active", paid_at: new Date().toISOString(),
  });
  expect(code.error).toBeNull();
  const scanned = async () => {
    const response = await request.get(`/qr/${slug}`, { headers: { "Accept-Language": "en" } });
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain("Open every day from 9 to 5");
    // The way to report a harmful page never goes away.
    expect(html).toContain("Report this code");
    return html;
  };
  // A buyer without the plan keeps the line.
  expect(await scanned()).toContain("Permanent QR code by Lifetime QR Code.");

  await page.goto("/pricing");
  await page.getByTestId("cookie-reject").click();
  await openSubscriptionSheet(page, "agency");
  await page.getByTestId("subscription-consent-agency").check();
  await page.getByTestId("subscribe-agency").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toHaveAttribute("data-plan", "agency");
  expect(await scanned()).not.toContain("Lifetime QR Code");
  await page.goto(`/qr/${slug}`);
  await info.attach("no-branding", { body: await page.screenshot(), contentType: "image/png" });

  // The plan ends: the page still opens (ADR 0003), only the line comes back.
  expect((await db.from("subscriptions").update({ status: "canceled" }).eq("user_id", ownerId)).error).toBeNull();
  expect(await scanned()).toContain("Permanent QR code by Lifetime QR Code.");
});
