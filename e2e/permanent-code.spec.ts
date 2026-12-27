import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openDashboardCard, openSheet, closeDialog, openCardRow, decodePng, page$, paidSessionFor, scan, sendStripeEvent, signInLinkFor, uniqueEmail } from "./helpers";

/**
 * The core promise, end to end: a buyer pays €29, downloads a code that scans,
 * changes the link later, and the printed code keeps working, archived or not.
 * Only a full refund stops it (ADR 0003). Selectors use data-testid and form
 * field names, never visible text, so the test works in every language.
 */
test("buy → download → scan → sign in → edit → archive → refund", async ({ page, request }, info) => {
  test.slow();
  const email = uniqueEmail(info.project.name);
  const first = `https://example.com/menu-${Date.now()}`;
  const second = `https://example.org/new-menu-${Date.now()}`;

  // 1. Buy without an account.
  await page.goto(page$("/create"));
  await page.locator('input[name="destination"]').fill(first);
  await page.getByTestId("create-name-row").click();
  await page.locator('input[name="name"]').fill("E2E table cards");
  await page.locator('input[name="consent"]').check();
  await page.locator('form button[type="submit"]').click();

  // 2. (Fake) Stripe Checkout, then back to the success page.
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  const ready = page.getByTestId("code-ready");
  await expect(ready).toBeVisible();
  await expect(ready.getByTestId("turtle")).toHaveAttribute("data-mood", "happy");
  const slug = (await ready.getAttribute("data-slug"))!;
  const shortLink = (await page.getByTestId("short-link").innerText()).trim();
  expect(shortLink.toLowerCase()).toContain(slug);

  // 3. The actual shell scans, as does the PNG. Open the download sheet, then the PDF sizes.
  expect((await decodePng(page, await ready.getByTestId("done-code-image").screenshot({ animations: "disabled" }))).toLowerCase()).toBe(shortLink.toLowerCase());
  await openSheet(page.getByTestId("done-download"), page.getByTestId("done-download-sheet"));
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByTestId("download-png").first().click()]);
  const decoded = await decodePng(page, await readFile((await png.path())!));
  expect(decoded.toLowerCase()).toBe(shortLink.toLowerCase());
  const [svg] = await Promise.all([page.waitForEvent("download"), page.getByTestId("download-svg").first().click()]);
  expect(await readFile((await svg.path())!, "utf8")).toContain("<svg");
  await page.getByTestId("done-print").click();
  const [pdf] = await Promise.all([page.waitForEvent("download"), ready.getByTestId("download-pdf").click()]);
  expect(pdf.suggestedFilename()).toBe(`qr-${slug}-a4.pdf`);
  expect((await readFile((await pdf.path())!)).subarray(0, 5).toString()).toBe("%PDF-");

  await page.getByTestId("done-download-close").click();

  // 4. Scanning the decoded code opens the destination.
  const scanUrl = `/qr/${slug}`; // the app fallback; the Worker serves the same decision at the edge
  expect(await scan(request, scanUrl)).toEqual({ status: 302, location: first });

  // 5. Sign in with the one-time email link.
  await page.getByTestId("open-dashboard").click();
  await page.locator('form button[type="submit"]').click();
  await page.goto(await signInLinkFor(request, email));
  await expect(page).toHaveURL(/\/dashboard/);
  const row = page.locator(`[data-testid="code-card"][data-slug="${slug}"]`);
  const card = await openDashboardCard(row);
  await card.getByTestId("print-sizes").click();
  const [cardPdf] = await Promise.all([page.waitForEvent("download"), card.getByTestId("download-pdf").click()]);
  expect(cardPdf.suggestedFilename()).toBe(`qr-${slug}-a4.pdf`);
  await closeDialog(page, "code-print-sheet");
  await expect(card).toBeVisible();
  const codeId = (await card.getAttribute("data-code-id"))!;

  // 6. Change the link: the same printed code now opens the new one.
  await card.getByTestId("edit-code").click();
  await card.locator('input[name="destination"]').fill(second);
  await card.getByTestId("save-code").click();
  await expect(card.getByTestId("code-page-status")).toHaveAttribute("data-state", "saved");
  expect(await scan(request, scanUrl)).toEqual({ status: 302, location: second });

  // 7. Archive only hides the code: it keeps redirecting.
  await expect(page.getByTestId("code-edit-sheet")).toBeHidden();
  await openCardRow(card, "archive-code");
  await expect(card).toHaveAttribute("data-status", "archived");
  expect(await scan(request, scanUrl)).toEqual({ status: 302, location: second });

  // 8. A repeated "checkout completed" webhook changes nothing.
  const session = await paidSessionFor(request, codeId);
  expect((await sendStripeEvent(request, "checkout.session.completed", { id: session.id, object: "checkout.session" })).status()).toBe(200);
  expect(await scan(request, scanUrl)).toEqual({ status: 302, location: second });

  // 9. A full refund is one of the three stated exceptions: the code stops.
  const refund = await sendStripeEvent(request, "charge.refunded", {
    id: `ch_e2e_${Date.now()}`,
    object: "charge",
    refunded: true,
    payment_intent: session.payment_intent,
  });
  expect(refund.status()).toBe(200);
  expect((await scan(request, scanUrl)).status).toBe(410);
});

test("a partial refund never stops a code", async ({ page, request }, info) => {
  const email = uniqueEmail(`partial-${info.project.name}`);
  const destination = `https://example.com/partial-${Date.now()}`;
  await page.goto(page$("/create"));
  await page.locator('input[name="destination"]').fill(destination);
  await page.locator('input[name="consent"]').check();
  await page.locator('form button[type="submit"]').click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  const slug = (await page.getByTestId("code-ready").getAttribute("data-slug"))!;

  const sessionRes = await request.get(`http://localhost:12111/__sessions/by-code?code_id=${await codeIdForSlug(slug)}`);
  const session = await sessionRes.json();
  await sendStripeEvent(request, "charge.refunded", { id: "ch_partial", object: "charge", refunded: false, payment_intent: session.payment_intent });
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });
});

test("unknown codes say not found, and scans of bad slugs are rejected", async ({ request }) => {
  expect((await scan(request, "/qr/doesnotexist1")).status).toBe(404);
  expect((await scan(request, "/qr/BAD_slug!")).status).toBe(404);
});

test("ops endpoints: cron needs the secret, health answers", async ({ request }) => {
  expect((await request.get("/api/cron/edge-sync?job=retry")).status()).toBe(401);
  expect((await request.get("/api/cron/edge-sync?job=retry", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401);
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ ok: true, database: true });
});

/** The fake Stripe keys sessions by code id; read it from the local database through the REST API. */
async function codeIdForSlug(slug: string): Promise<string> {
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/codes?slug=eq.${slug}&select=id`;
  const key = process.env.SUPABASE_SECRET_KEY!;
  const res = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  const rows = (await res.json()) as { id: string }[];
  return rows[0].id;
}
