import { createHmac } from "node:crypto";
import { expect, type APIRequestContext, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import jsQR from "jsqr";

/** Locale prefix for localized pages ("" = English, unprefixed). Route handlers (/qr, /api, /auth) never get one. */
export const LOCALE = process.env.E2E_LOCALE ?? "";
export const page$ = (path: string) => (LOCALE ? `/${LOCALE}${path}` : path);

export const uniqueEmail = (tag: string) => `e2e-${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

const MAILPIT = process.env.E2E_MAIL_URL ?? "http://127.0.0.1:54324";
const FAKE_STRIPE = "http://localhost:12111";

/** What a phone does when it scans: one request, no redirect following. */
export async function scan(request: APIRequestContext, url: string) {
  const res = await request.get(url, { maxRedirects: 0 });
  return { status: res.status(), location: res.headers()["location"] ?? null };
}

/** Decodes a downloaded PNG in the browser (canvas) and reads it with jsQR, like a phone camera would. */
export async function decodePng(page: Page, png: Buffer): Promise<string> {
  const { width, height, pixels } = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    return { width: canvas.width, height: canvas.height, pixels: Array.from(data) };
  }, png.toString("base64"));
  const result = jsQR(Uint8ClampedArray.from(pixels), width, height);
  expect(result, "downloaded PNG must decode as a QR code").not.toBeNull();
  return result!.data;
}

/** Waits for the sign-in email in the local Supabase mail catcher and returns its link. */
export async function signInLinkFor(request: APIRequestContext, email: string): Promise<string> {
  for (let i = 0; i < 30; i++) {
    const search = await request.get(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`);
    if (search.ok()) {
      const { messages } = (await search.json()) as { messages: { ID: string }[] };
      if (messages?.length) {
        const message = await (await request.get(`${MAILPIT}/api/v1/message/${messages[0].ID}`)).json();
        const html = String(message.HTML ?? message.Text ?? "");
        const link = /https?:\/\/[^\s"'<>]+\/auth\/v1\/verify[^\s"'<>]+/.exec(html)?.[0];
        if (link) return link.replace(/&amp;/g, "&");
      }
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`no sign-in email for ${email}`);
}

/** The newest email to this address in the local Supabase mail catcher. */
export async function signInEmailFor(request: APIRequestContext, email: string): Promise<{ Subject: string; HTML: string }> {
  const search = await request.get(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`);
  const { messages } = (await search.json()) as { messages: { ID: string }[] };
  return (await request.get(`${MAILPIT}/api/v1/message/${messages[0].ID}`)).json();
}

/** The fake Stripe session that paid for a code, so tests can send webhook events about it. */
export async function paidSessionFor(request: APIRequestContext, codeId: string) {
  const res = await request.get(`${FAKE_STRIPE}/__sessions/by-code?code_id=${codeId}`);
  expect(res.ok()).toBe(true);
  return (await res.json()) as { id: string; payment_intent: string };
}

/** Refunds or disputes a payment at the fake Stripe, without telling the app. */
export async function setPayment(request: APIRequestContext, id: string, change: { refunded?: boolean; disputes?: string[] }) {
  expect((await request.post(`${FAKE_STRIPE}/__payments`, { data: { id, ...change } })).ok()).toBe(true);
}

/**
 * Sends a webhook event signed exactly like Stripe does (t=…,v1=HMAC-SHA256). A refund or a dispute
 * also happens at the fake Stripe first, because the app asks there; `late` leaves out that step,
 * for an event that is delivered after the payment has moved on.
 */
export async function sendStripeEvent(
  request: APIRequestContext,
  type: string,
  object: Record<string, unknown>,
  options: { late?: boolean } = {},
) {
  const payment = String(object.payment_intent ?? "");
  if (!options.late && type === "charge.refunded") await setPayment(request, payment, { refunded: object.refunded === true });
  if (!options.late && type.startsWith("charge.dispute.")) await setPayment(request, payment, { disputes: [String(object.status)] });
  const secret = process.env.STRIPE_WEBHOOK_SECRET ?? "whsec_e2e";
  const payload = JSON.stringify({
    id: `evt_e2e_${Date.now()}`,
    object: "event",
    type,
    api_version: "2025-01-01",
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    data: { object },
  });
  const t = Math.floor(Date.now() / 1000);
  const v1 = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return request.post("/api/stripe/webhook", {
    data: payload,
    headers: { "content-type": "application/json", "stripe-signature": `t=${t},v1=${v1}` },
  });
}

/** Local Supabase with full access, to prepare and inspect rows. Refuses any other host. */
export function localDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  return createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
}

/** Fills in /create and goes to the fake checkout. Returns the checkout session id. */
export async function startCodeCheckout(page: Page, destination: string): Promise<string> {
  await page.goto(page$("/create"));
  await page.locator('input[name="destination"]').fill(destination);
  await page.locator('input[name="consent"]').check();
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByTestId("fake-email")).toBeVisible();
  return new URL(page.url()).pathname.split("/").pop()!;
}

/** Buys one code as a guest. Returns its slug; the page shows the success page. */
export async function buyCode(page: Page, destination: string, email: string): Promise<string> {
  await startCodeCheckout(page, destination);
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  return (await page.getByTestId("code-ready").getAttribute("data-slug"))!;
}

/** Sign in a test buyer via local Supabase, without going through
 * the login form. Never use a real Supabase project. */
export async function signInBuyer(context: BrowserContext, email: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const result = await admin.auth.admin.generateLink({ type: "magiclink", email });
  expect(result.error).toBeNull();
  if (!result.data.properties) throw new Error("local magic link missing");
  const cookies = new Map<string, { name: string; value: string; options: CookieOptions }>();
  const supabase = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => [...cookies.values()],
      setAll: (list) => { for (const cookie of list) cookies.set(cookie.name, cookie); },
    },
  });
  const verified = await supabase.auth.verifyOtp({
    // "signup" for an email without an account yet, "magiclink" for a known one.
    type: result.data.properties.verification_type as "signup" | "magiclink",
    token_hash: result.data.properties.hashed_token,
  });
  expect(verified.error).toBeNull();
  expect(verified.data.session).not.toBeNull();
  await context.addCookies([...cookies.values()].filter((cookie) => cookie.value).map(({ name, value }) => ({
    name, value, url: "http://localhost:3000",
  })));
}

/** Open the selected row on its own page and return a locator for the detail. */
export async function openDashboardCard(card: Locator) {
  const page = card.page();
  // Older callers name the detail test id before navigating.
  let target = card;
  const details = /code-details-([0-9a-f-]{36})/i.exec(card.toString())?.[1];
  if (details) target = page.locator(`[data-testid="code-card"][data-code-id="${details}"]`);
  if (details && await card.isVisible()) return card;
  await expect(target).toBeVisible();
  const id = (await target.getAttribute("data-code-id"))!;
  const detail = page.getByTestId(`code-details-${id}`);
  await target.getByTestId("code-open").click();
  await expect(detail).toBeVisible();
  return detail;
}

export async function openDashboardSearch(page: Page) {
  await expect(page.getByTestId("code-results")).toBeVisible();
  const toggle = page.getByTestId("search-toggle");
  if (await toggle.isVisible() && await toggle.getAttribute("aria-expanded") === "false") await toggle.click();
}

export async function openFilters(page: Page) {
  await openDashboardSearch(page);
  await openSheet(page.getByTestId("chip-filters"), page.getByTestId("filters-sheet"));
}

export async function closeDialog(page: Page, id: string) {
  // Native modal sheets close on Escape, and this also checks the dismissal.
  await page.keyboard.press("Escape");
  await expect(page.getByTestId(id)).toBeHidden();
}

export async function openAccountMenu(page: Page) {
  // Next.js keeps the page we came from in the document, hidden, with its own header.
  await openSheet(page.getByTestId("account-menu").filter({ visible: true }), page.getByTestId("account-menu-sheet"));
}

export async function openCardRow(card: Locator, testId: string) {
  if (testId !== "print-sizes") await openSheet(card.getByTestId("code-menu"), card.getByTestId("code-menu-panel"));
  await card.getByTestId(testId).click();
}

/** After streaming, a visible trigger can appear before React has hydrated it. Try until its sheet opens. */
export async function openSheet(trigger: Locator, sheet: Locator) {
  await expect(async () => {
    if (!(await sheet.isVisible())) await trigger.click();
    await expect(sheet).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 15_000 });
}

/** Open the new pricing sheet without coupling checkout tests to its layout. */
export async function openSubscriptionSheet(page: Page, plan: "business" | "agency") {
  await openSheet(page.getByTestId(`choose-${plan}`), page.getByTestId("plan-sheet"));
  await expect(page.getByTestId(`subscription-consent-${plan}`)).toBeVisible();
}
