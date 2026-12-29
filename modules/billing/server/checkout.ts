import "server-only";
import type { PageContent } from "@/modules/pages";
import { insertPendingPage } from "@/modules/pages/server";
import { after, connection } from "next/server";
import { ensureAccountForEmail } from "@/modules/auth/server";
import type { Attribution } from "@/modules/marketing";
import { serviceSupabase } from "@/modules/core/server";
import {
  activatePaidCode,
  createPendingCode,
  isShortLinkBaseConfigured,
  type Code,
} from "@/modules/codes/server";
import { DEFAULT_LOCALE, href, type Locale } from "@/modules/i18n";
import type { ContentType } from "@/modules/redirect";
import { isPackSku, SKUS, type PackSku } from "../domain/catalog.ts";
import { sellerCheckoutParams, sellerOf } from "../domain/managed.ts";
import { APP_TAG } from "./app-tag.ts";
import { grantPackCredits } from "./credits.ts";
import { settleAfterDelivery } from "./settlement.ts";
import { isBadRequest, isLiveMode, isManagedPayments, stripe } from "./stripe.ts";


/**
 * Starts payment for one permanent code: reserves the slug, opens Stripe Checkout.
 * The buyer does not need an account; we create one from the email they pay with.
 */
export async function startPermanentCodeCheckout(input: {
  destination: string;
  name: string | null;
  /** Design chosen before payment, already validated (parseQrStyle). */
  style?: object | null;
  /** Non-link codes (vCard, Wi-Fi…) open a hosted page; content already validated (ADR 0012). */
  contentType?: ContentType;
  page?: PageContent;
  siteOrigin: string;
  /** Page language: Stripe sends the buyer back to the same language, receipts use it too. */
  locale?: Locale;
  user: { id: string; email: string } | null;
  /**
   * The buyer asked for immediate delivery and accepted these Terms (EU Consumer
   * Rights Directive art. 16(m)). Stored on the session as proof.
   */
  consent: { termsVersion: string; acceptedAt: string };
  /** Answer to the review question (ADR 0017). Null or missing: it was not shown. */
  reviewAsk?: boolean | null;
  source?: Attribution | null;
}): Promise<string> {
  // A printed code can never change its address, so real sales must use the short domain.
  if (isLiveMode() && !isShortLinkBaseConfigured()) {
    throw new Error("SHORT_LINK_BASE must be set before taking live payments");
  }

  const price = await priceFor("permanent_single");
  const locale = input.locale ?? DEFAULT_LOCALE;

  const code = await createPendingCode({
    destination: input.destination,
    name: input.name,
    style: input.style ?? null,
    contentType: input.contentType,
  });
  if(input.page) await insertPendingPage(code.id,input.page);
  const metadata = {
    app: APP_TAG,
    code_id: code.id,
    sku: "permanent_single",
    user_id: input.user?.id ?? "",
    terms_version: input.consent.termsVersion,
    immediate_delivery_consent_at: input.consent.acceptedAt,
  };

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: price.id, quantity: 1 }],
    client_reference_id: code.id,
    metadata,
    payment_intent_data: { metadata },
    customer_email: input.user?.email || undefined,
    customer_creation: "always",
    billing_address_collection: "auto",
    allow_promotion_codes: true,
    ...sellerCheckoutParams(
      isManagedPayments(),
      locale,
      "You asked for your code to be delivered right away, so the statutory 14-day withdrawal right ends at delivery.",
    ),
    success_url: `${input.siteOrigin}${href(locale, "/create/done")}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.siteOrigin}${href(locale, "/create")}?canceled=1`,
  });

  const { error } = await serviceSupabase().from("orders").insert({
    locale,
    code_id: code.id,
    user_id: input.user?.id ?? null,
    review_ask: input.reviewAsk ?? null,
    sku: "permanent_single",
    quantity: 1,
    status: "open",
    stripe_checkout_session_id: session.id,
    livemode: session.livemode,
  });
  if (error) throw new Error(`create order failed: ${error.message}`);
  if (input.source) saveOrderSource(session.id, input.source);
  if (!session.url) throw new Error("Stripe returned no checkout url");
  return session.url;
}

/**
 * Starts payment for a pack of 10 or 50 codes. Paying adds credits to the account;
 * the buyer then makes codes from them (one by one, in bulk or from a CSV file).
 */
export async function startPackCheckout(input: {
  sku: PackSku;
  siteOrigin: string;
  /** Page language for the return pages and the receipt. */
  locale?: Locale;
  user: { id: string; email: string } | null;
  /** Same proof as for a single code: Terms version and consent to immediate delivery. */
  consent: { termsVersion: string; acceptedAt: string };
  /** Answer to the review question (ADR 0017). Null or missing: it was not shown. */
  reviewAsk?: boolean | null;
  source?: Attribution | null;
}): Promise<string> {
  if (isLiveMode() && !isShortLinkBaseConfigured()) {
    throw new Error("SHORT_LINK_BASE must be set before taking live payments");
  }
  const price = await priceFor(input.sku);
  const locale = input.locale ?? DEFAULT_LOCALE;

  const { data: order, error } = await serviceSupabase()
    .from("orders")
    .insert({ locale, user_id: input.user?.id ?? null, sku: input.sku, quantity: SKUS[input.sku].codes, status: "open", review_ask: input.reviewAsk ?? null })
    .select("id")
    .single<{ id: string }>();
  if (error || !order) throw new Error(`create order failed: ${error?.message}`);

  const metadata = {
    app: APP_TAG,
    order_id: order.id,
    sku: input.sku,
    user_id: input.user?.id ?? "",
    terms_version: input.consent.termsVersion,
    immediate_delivery_consent_at: input.consent.acceptedAt,
  };
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: price.id, quantity: 1 }],
    client_reference_id: order.id,
    metadata,
    payment_intent_data: { metadata },
    customer_email: input.user?.email || undefined,
    customer_creation: "always",
    billing_address_collection: "auto",
    allow_promotion_codes: true,
    ...sellerCheckoutParams(
      isManagedPayments(),
      locale,
      "You asked for codes to be delivered right away: the statutory 14-day withdrawal right for each code ends when you make it.",
    ),
    success_url: `${input.siteOrigin}${href(locale, "/packs/done")}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.siteOrigin}${href(locale, "/packs")}?canceled=1`,
  });

  const update = await serviceSupabase()
    .from("orders")
    .update({ stripe_checkout_session_id: session.id, livemode: session.livemode })
    .eq("id", order.id);
  if (update.error) throw new Error(`save checkout session failed: ${update.error.message}`);
  if (input.source) saveOrderSource(session.id, input.source);
  if (!session.url) throw new Error("Stripe returned no checkout url");
  return session.url;
}

/** Attribution is deliberately outside the payment transaction and cannot block it. */
function saveOrderSource(sessionId: string, source: Attribution) {
  try {
    after(async () => {
      try {
        await serviceSupabase().from("orders").update({ source }).eq("stripe_checkout_session_id", sessionId).is("source", null);
      } catch { /* Optional data; never log source or payment identifiers. */ }
    });
  } catch { /* The response must still reach checkout. */ }
}

async function priceFor(sku: keyof typeof SKUS) {
  const { lookupKey } = SKUS[sku];
  const prices = await stripe().prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price) throw new Error(`Stripe price ${lookupKey} not found`);
  return price;
}

/** What the buyer actually paid for this Checkout Session, after discounts, VAT included. */
export interface PaidAmount {
  /** Minor units (cents), or null if Stripe did not report it. */
  total: number | null;
  /** Lower-case ISO currency, e.g. "eur". */
  currency: string | null;
}

export type FulfillResult =
  | { state: "paid"; code: Code; email: string; paid: PaidAmount }
  | { state: "paid-pack"; credits: number; email: string; userId: string; paid: PaidAmount }
  | { state: "processing" }
  /**
   * Paid once, but nothing to show: the code belongs to another account now, or it was refunded,
   * disputed or paused. The new owner's link and design never leave this module.
   */
  | { state: "unavailable" }
  | { state: "not-found" };

/**
 * Called by the success page and by the webhook, in any order and any number
 * of times. The first call that sees a paid session activates the code.
 */
export async function fulfillCheckoutSession(sessionId: string): Promise<FulfillResult> {
  // Stripe and the order update read the clock. With Cache Components a done page must not do that
  // while it is prerendered, so wait for the real request first (no-op in the webhook).
  await connection();
  let session;
  try {
    session = await stripe().checkout.sessions.retrieve(sessionId);
  } catch (error) {
    if (isBadRequest(error)) return { state: "not-found" };
    // An outage is not "no such payment": the webhook must answer with an error and be retried.
    throw error;
  }
  // The Stripe account is shared with the old site: ignore sessions that are not ours.
  const codeId = session.metadata?.code_id;
  const sku = session.metadata?.sku;
  const packOrderId = isPackSku(sku) ? session.metadata?.order_id : undefined;
  if (session.metadata?.app !== APP_TAG || (!codeId && !packOrderId)) return { state: "not-found" };
  if (session.payment_status === "unpaid") return { state: "processing" };

  const email = session.customer_details?.email ?? session.customer_email ?? "";
  const paid: PaidAmount = { total: session.amount_total ?? null, currency: session.currency ?? null };
  const db = serviceSupabase();
  const order = await db
    .from("orders")
    .select("status, user_id")
    .eq("stripe_checkout_session_id", session.id)
    .maybeSingle<{ status: string; user_id: string | null }>();
  if (order.error) throw new Error(`load order failed: ${order.error.message}`);
  // Delivered before: the buyer is on the order. Null once they deleted their account, and an old
  // link must not make them a new one.
  const delivered = order.data && order.data.status !== "open" && order.data.status !== "expired";
  if (delivered && !order.data?.user_id) return { state: "unavailable" };
  const ownerId =
    (delivered && order.data?.user_id) || session.metadata?.user_id || (email ? await ensureAccountForEmail(email) : null);
  if (!ownerId) throw new Error(`session ${session.id} is paid but has no email`);

  const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  const { error } = await db
    .from("orders")
    .update({
      status: "paid",
      user_id: ownerId,
      email,
      amount_total: session.amount_total,
      amount_subtotal: session.amount_subtotal,
      amount_discount: session.total_details?.amount_discount ?? 0,
      currency: session.currency,
      // For the receipt (VAT invoice): who paid, as entered at checkout.
      buyer_name: session.customer_details?.business_name || session.customer_details?.name || null,
      buyer_address: session.customer_details?.address ?? null,
      buyer_country: session.customer_details?.address?.country ?? null,
      buyer_tax_id: session.customer_details?.tax_ids?.[0]?.value ?? null,
      stripe_payment_intent_id: paymentIntentId ?? null,
      // Sold by Link: no VAT receipt of ours, the dashboard links to Link's invoice instead.
      seller: sellerOf(session),
      stripe_invoice_id: (typeof session.invoice === "string" ? session.invoice : session.invoice?.id) ?? null,
      livemode: session.livemode,
      paid_at: new Date().toISOString(),
    })
    .eq("stripe_checkout_session_id", session.id)
    .eq("status", "open");
  if (error) throw new Error(`mark order paid failed: ${error.message}`);

  if (packOrderId && isPackSku(sku)) {
    // Always run: the ledger credits a pack once, so a repeat call changes nothing.
    await grantPackCredits(packOrderId, ownerId, SKUS[sku].codes);
    if ((await settleAfterDelivery(paymentIntentId)) !== "paid") return { state: "unavailable" };
    return { state: "paid-pack", credits: SKUS[sku].codes, email, userId: ownerId, paid };
  }
  if (!codeId) return { state: "not-found" };

  // Always run: it is a no-op once active, and it repairs a half-finished earlier call.
  const code = await activatePaidCode(codeId, ownerId);
  if (!code) return { state: "not-found" };
  if ((await settleAfterDelivery(paymentIntentId)) !== "paid") return { state: "unavailable" };
  // This link belongs to whoever paid. After a transfer the code is someone else's (ADR 0010).
  if (code.ownerId !== ownerId || !isWorking(code)) return { state: "unavailable" };
  return { state: "paid", code, email, paid };
}

const isWorking = (code: Code) => code.status === "active" || code.status === "archived";

/**
 * fulfillCheckoutSession for the pages Stripe sends the buyer back to. A temporary Stripe or
 * database problem must not look like a failed payment: the page says "processing", and the
 * webhook finishes the purchase.
 */
export async function checkoutResult(sessionId: string): Promise<FulfillResult> {
  // Outside the try: during prerender connection() rejects on purpose.
  await connection();
  try {
    return await fulfillCheckoutSession(sessionId);
  } catch (error) {
    console.error("[billing] purchase confirmation failed", error);
    return { state: "processing" };
  }
}
