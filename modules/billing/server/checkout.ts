import "server-only";
import { ensureAccountForEmail } from "@/modules/auth/server";
import { serviceSupabase } from "@/modules/core/server";
import {
  activatePaidCode,
  createPendingCode,
  getCodeById,
  isShortLinkBaseConfigured,
  type Code,
} from "@/modules/codes/server";
import { SKUS } from "../domain/catalog.ts";
import { isLiveMode, stripe } from "./stripe.ts";

/** Marks our Checkout sessions; the Stripe account also serves qrcodeforfree.com. */
const APP_TAG = "lifetimeqrcode";

/**
 * Starts payment for one permanent code: reserves the slug, opens Stripe Checkout.
 * The buyer does not need an account; we create one from the email they pay with.
 */
export async function startPermanentCodeCheckout(input: {
  destination: string;
  name: string | null;
  siteOrigin: string;
  user: { id: string; email: string } | null;
  /**
   * The buyer asked for immediate delivery and accepted these Terms (EU Consumer
   * Rights Directive art. 16(m)). Stored on the session as proof.
   */
  consent: { termsVersion: string; acceptedAt: string };
}): Promise<string> {
  // A printed code can never change its address, so real sales must use the short domain.
  if (isLiveMode() && !isShortLinkBaseConfigured()) {
    throw new Error("SHORT_LINK_BASE must be set before taking live payments");
  }

  const sku = SKUS.permanent_single;
  const prices = await stripe().prices.list({ lookup_keys: [sku.lookupKey], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price) throw new Error(`Stripe price ${sku.lookupKey} not found`);

  const code = await createPendingCode({ destination: input.destination, name: input.name });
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
    tax_id_collection: { enabled: true },
    allow_promotion_codes: true,
    custom_text: {
      submit: {
        message:
          "You asked for your code to be delivered right away, so the statutory 14-day withdrawal right ends at delivery.",
      },
    },
    success_url: `${input.siteOrigin}/create/done?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.siteOrigin}/create?canceled=1`,
  });

  const { error } = await serviceSupabase().from("orders").insert({
    code_id: code.id,
    user_id: input.user?.id ?? null,
    sku: "permanent_single",
    quantity: 1,
    status: "open",
    stripe_checkout_session_id: session.id,
    livemode: session.livemode,
  });
  if (error) throw new Error(`create order failed: ${error.message}`);
  if (!session.url) throw new Error("Stripe returned no checkout url");
  return session.url;
}

export type FulfillResult =
  | { state: "paid"; code: Code; email: string }
  | { state: "processing" }
  | { state: "not-found" };

/**
 * Called by the success page and by the webhook, in any order and any number
 * of times. The first call that sees a paid session activates the code.
 */
export async function fulfillCheckoutSession(sessionId: string): Promise<FulfillResult> {
  let session;
  try {
    session = await stripe().checkout.sessions.retrieve(sessionId);
  } catch {
    return { state: "not-found" };
  }
  // The Stripe account is shared with the old site: ignore sessions that are not ours.
  const codeId = session.metadata?.code_id;
  if (session.metadata?.app !== APP_TAG || !codeId) return { state: "not-found" };
  if (session.payment_status === "unpaid") return { state: "processing" };

  const email = session.customer_details?.email ?? session.customer_email ?? "";
  const ownerId = session.metadata?.user_id || (email ? await ensureAccountForEmail(email) : null);
  if (!ownerId) throw new Error(`session ${session.id} is paid but has no email`);

  const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  const { error } = await serviceSupabase()
    .from("orders")
    .update({
      status: "paid",
      user_id: ownerId,
      email,
      amount_total: session.amount_total,
      currency: session.currency,
      stripe_payment_intent_id: paymentIntentId ?? null,
      livemode: session.livemode,
      paid_at: new Date().toISOString(),
    })
    .eq("stripe_checkout_session_id", session.id)
    .eq("status", "open");
  if (error) throw new Error(`mark order paid failed: ${error.message}`);

  // Always run: it is a no-op once active, and it repairs a half-finished earlier call.
  const code = (await activatePaidCode(codeId, ownerId)) ?? (await getCodeById(codeId));
  if (!code) return { state: "not-found" };
  return { state: "paid", code, email };
}
