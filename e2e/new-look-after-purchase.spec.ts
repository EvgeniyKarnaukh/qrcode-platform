import { openSubscriptionSheet } from "./helpers";
import { createHash, randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { captureC27, dismissCookies, businessBuyer } from "./new-look-c27-helpers";
import { decodePng, localDb, openSheet, paidSessionFor, sendStripeEvent, signInBuyer, uniqueEmail } from "./helpers";

test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

async function capture(page: Page, marker: string, name: string) {
  await expect(page.getByTestId(marker)).toBeVisible();
  await dismissCookies(page);
  await expect(page.locator("main")).toHaveCount(1);
  await captureC27(page, name);
}

async function translations(page: Page, path: string, marker: string, name: string) {
  if (test.info().project.name !== "mobile") return;
  for (const lang of ["de", "uk"]) {
    await page.goto(`/${lang}${path}`);
    await capture(page, marker, `${name}-${lang}`);
  }
  await page.goto(path);
  await expect(page.getByTestId(marker)).toBeVisible();
}

const currentPath = (page: Page) => new URL(page.url()).pathname + new URL(page.url()).search;
const token = () => {
  const value = randomBytes(32).toString("base64url");
  return { value, hash: createHash("sha256").update(value).digest("hex") };
};

test("One code: processing, real styled shell, download sheets, buyer and refund", async ({ page, context, request }) => {
  test.setTimeout(180_000);
  const email = uniqueEmail("c28-code");
  const destination = "https://example.com/" + "very-long-menu".repeat(7);
  await page.goto("/create");
  await dismissCookies(page);
  await page.getByTestId("create-destination").fill(destination);
  await page.getByTestId("create-design-row").click();
  await page.getByTestId("style-logo").click();
  await page.getByTestId("style-logo-star").click();
  await page.getByTestId("style-more-settings").click();
  await page.getByTestId("style-foreground").fill("#0b6b66");
  await page.getByTestId("create-design-close").click();
  await page.getByTestId("create-consent").check();
  await page.getByTestId("create-checkout").click();
  await expect(page.getByTestId("fake-email")).toBeVisible();
  const payUrl = page.url(), sessionId = new URL(payUrl).pathname.split("/").pop()!;
  const path = `/create/done?session_id=${sessionId}`;
  await page.goto(path);
  await capture(page, "done-processing", "code-processing");
  await expect(page.getByTestId("turtle")).toHaveCount(0);
  await page.goto(payUrl);
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await capture(page, "code-ready", "code-guest");
  const slug = (await page.getByTestId("code-ready").getAttribute("data-slug"))!;
  const link = (await page.getByTestId("short-link").innerText()).trim();
  const qr = page.getByTestId("done-code-image");
  expect(decodeURIComponent(await qr.evaluate(el => el.querySelector("img")!.src))).toContain("#0B6B66");
  const row = await localDb().from("codes").select("id,style").eq("slug", slug).single();
  expect(row.error).toBeNull();
  expect(row.data!.style).toMatchObject({ foreground: "#0B6B66", logo: { kind: "preset", id: "star" } });
  expect((await decodePng(page, await qr.screenshot())).toLowerCase()).toBe(link.toLowerCase());
  await openSheet(page.getByTestId("done-download"), page.getByTestId("done-download-sheet"));
  await captureC27(page, "download-formats");
  for (const format of ["png", "svg"]) {
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId(`download-${format}`).click()]);
    expect(download.suggestedFilename()).toBe(`qr-${slug}.${format}`);
    await expect(page.getByTestId("done-download-sheet")).toBeVisible();
  }
  await page.getByTestId("done-print").click();
  await expect(page.getByTestId("download-pdf")).toBeVisible();
  await captureC27(page, "download-print");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("done-download-sheet")).toBeHidden();
  await expect(page.getByTestId("done-download")).toBeFocused();
  await translations(page, path, "code-ready", "code-ready");
  await expect(page.getByTestId("open-dashboard")).toHaveAttribute("href", `/login?email=${encodeURIComponent(email)}`);
  await signInBuyer(context, email);
  await page.goto(path);
  await capture(page, "code-ready", "code-buyer");
  await expect(page.getByTestId("open-dashboard")).toHaveAttribute("href", "/dashboard");
  await expect(page.getByTestId("code-ready")).not.toContainText(email);
  const session = await paidSessionFor(request, row.data!.id);
  expect((await sendStripeEvent(request, "charge.refunded", { id: `ch_c28_${Date.now()}`, object: "charge", refunded: true, payment_intent: session.payment_intent })).ok()).toBe(true);
  await page.goto(path);
  await capture(page, "done-unavailable", "code-refunded");
  for (const id of ["code-ready", "short-link", "done-download", "download-png", "turtle"]) await expect(page.getByTestId(id)).toHaveCount(0);
  await expect(page.getByTestId("done-unavailable")).not.toContainText(email);
  await page.goto("/create/done");
  await capture(page, "done-missing", "code-missing");
});

test("Pack and plan: processing, real purchases, guest and signed-in states", async ({ page, context }) => {
  test.setTimeout(180_000);
  const email = uniqueEmail("c28-pack");
  await page.goto("/packs");
  await dismissCookies(page);
  await page.getByTestId("pack-consent-pack_10").check();
  await page.getByTestId("pack-checkout-pack_10").click();
  await expect(page.getByTestId("fake-email")).toBeVisible();
  const payUrl = page.url();
  const packPath = `/packs/done?session_id=${new URL(payUrl).pathname.split("/").pop()!}`;
  await page.goto(packPath);
  await capture(page, "pack-processing", "pack-processing");
  await expect(page.getByTestId("turtle")).toHaveCount(0);
  await page.goto(payUrl);
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await capture(page, "pack-ready", "pack-guest");
  await expect(page.getByTestId("pack-ready")).toHaveAttribute("data-credits", "10");
  await expect(page.getByTestId("pack-make")).toHaveAttribute("href", /\/login\?email=/);
  await expect(page.getByTestId("pack-one")).toHaveCount(0);
  await translations(page, packPath, "pack-ready", "pack-guest");
  await signInBuyer(context, email);
  await page.goto(packPath);
  await capture(page, "pack-ready", "pack-buyer");
  await expect(page.getByTestId("pack-make")).toHaveAttribute("href", "/dashboard/bulk");
  await expect(page.getByTestId("pack-one")).toHaveAttribute("href", "/create");
  await page.goto("/packs/done");
  await capture(page, "pack-missing", "pack-missing");
  await context.clearCookies();
  await page.goto("/pricing/done?session_id=cs_test_not_found");
  await capture(page, "subscription-processing", "plan-processing");
  await expect(page.getByTestId("turtle")).toHaveCount(0);
  await page.goto("/pricing");
  await openSubscriptionSheet(page, "agency");
  await page.getByTestId("subscription-consent-agency").check();
  await page.getByTestId("subscribe-agency").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await capture(page, "subscription-ready", "plan-guest");
  const planPath = currentPath(page);
  await expect(page.getByTestId("subscription-done-plan")).toHaveText("Agency");
  await expect(page.getByTestId("subscription-renewal-date")).not.toBeEmpty();
  await translations(page, planPath, "subscription-ready", "plan");
  await signInBuyer(context, email);
  await page.goto(planPath);
  await capture(page, "subscription-ready", "plan-buyer");
  await expect(page.getByTestId("subscription-ready")).not.toContainText("Sign in with the email you used at checkout.");
});

test("Invite and transfer: roles, errors, foreign email, styled QR and one-use notices", async ({ page, context }) => {
  test.setTimeout(180_000);
  const { db, id, email } = await businessBuyer();
  const receiver = uniqueEmail("c28-recipient");
  const invitation = token();
  const expires = new Date(Date.now() + 86400000).toISOString();
  expect((await db.from("team_members").insert({ account_id: id, email: receiver, role: "admin", invite_token_hash: invitation.hash, invite_expires_at: expires, invited_by: id })).error).toBeNull();
  const invitePath = `/invite/${invitation.value}`;
  for (const role of ["admin", "editor", "viewer"]) {
    expect((await db.from("team_members").update({ role }).eq("invite_token_hash", invitation.hash)).error).toBeNull();
    await page.goto(invitePath);
    await capture(page, "invite-sign-in", `invite-guest-${role}`);
  }
  await translations(page, invitePath, "invite-sign-in", "invite");
  const offer = token();
  const slug = `c28${randomBytes(5).toString("hex")}`;
  const code = await db.from("codes").insert({ owner_id: id, name: null, slug, destination: "https://example.org/private-destination", status: "active", paid_at: new Date().toISOString(), style: { v: 1, modules: "square", corners: "square", foreground: "#0B6B66", background: "#FFFFFF", logo: { kind: "preset", id: "star" }, frame: null } }).select("id").single();
  expect(code.error).toBeNull();
  expect((await db.from("code_transfers").insert({ code_id: code.data!.id, from_account_id: id, to_email: receiver, token_hash: offer.hash, expires_at: expires })).error).toBeNull();
  const transferPath = `/transfer/${offer.value}`;
  await page.goto(transferPath);
  await capture(page, "transfer-sign-in", "transfer-guest");
  const qr = page.getByTestId("transfer-qr");
  expect(decodeURIComponent(await qr.evaluate(el => el.querySelector("img")!.src))).toContain("#0B6B66");
  expect((await decodePng(page, await qr.screenshot())).toLowerCase()).toBe(`http://localhost:3000/qr/${slug}`);
  await expect(page.locator("main")).not.toContainText("private-destination");
  await translations(page, transferPath, "transfer-sign-in", "transfer");
  await signInBuyer(context, email);
  for (const [kind, path] of [["invite", invitePath], ["transfer", transferPath]]) {
    await page.goto(path);
    await capture(page, `${kind}-wrong-email`, `${kind}-wrong-email`);
    await expect(page.getByTestId(`${kind}-accept`)).toHaveCount(0);
  }
  await signInBuyer(context, receiver);
  await page.goto(invitePath + "?error=failed");
  await capture(page, "invite-accept", "invite-error");
  await expect(page.getByTestId("invite-error")).toContainText("Please try again");
  await page.goto(invitePath + "?error=seatsFull");
  await capture(page, "invite-accept", "invite-seats-full");
  await page.goto(invitePath);
  await capture(page, "invite-accept", "invite-ready");
  await page.getByTestId("invite-accept").click();
  await expect(page.getByTestId("account-notice")).toHaveText("You’re on the team.");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.reload();
  await expect(page.getByTestId("account-notice")).toHaveCount(0);
  await page.goto(invitePath);
  await capture(page, "invite-invalid", "invite-used");
  await page.goto(transferPath + "?error=failed");
  await capture(page, "transfer-accept", "transfer-error");
  await page.goto(transferPath);
  await capture(page, "transfer-accept", "transfer-ready");
  await page.getByTestId("transfer-accept").click();
  await expect(page.getByTestId("account-notice")).toHaveText("The code is now in your account.");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator(`[data-testid="code-card"][data-slug="${slug}"]`)).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("account-notice")).toHaveCount(0);
  await page.goto(transferPath);
  await capture(page, "transfer-invalid", "transfer-used");
});
