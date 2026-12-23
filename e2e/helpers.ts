import { createHmac } from "node:crypto";
import { expect, type APIRequestContext, type BrowserContext, type Page } from "@playwright/test";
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

/** Sends a webhook event signed exactly like Stripe does (t=…,v1=HMAC-SHA256). */
export async function sendStripeEvent(request: APIRequestContext, type: string, object: Record<string, unknown>) {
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
