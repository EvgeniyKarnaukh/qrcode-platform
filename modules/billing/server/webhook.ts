import "server-only";
import type Stripe from "stripe";
import { serviceSupabase, requireEnv } from "@/modules/core/server";
import { restoreDisputedCode, stopCodeForPayment } from "@/modules/codes/server";
import { isPackSku } from "../domain/catalog.ts";
import { fulfillCheckoutSession } from "./checkout.ts";
import { sendPurchaseConfirmation } from "./receipts.ts";
import { codeIdsFromPack, restoreDisputedPackCredits, revokePackCredits } from "./credits.ts";
import { sendRenewalReminder } from "./renewal.ts";
import { stripe } from "./stripe.ts";
import {
  fulfillSubscriptionCheckout,
  recordPaidInvoice,
  setInvoiceStatusByPaymentIntent,
  syncSubscription,
  type IncludedCodesResolver,
} from "./subscriptions.ts";

export function verifyStripeEvent(payload: string, signature: string): Stripe.Event {
  return stripe().webhooks.constructEvent(payload, signature, requireEnv("STRIPE_WEBHOOK_SECRET"));
}

/**
 * Stripe events we act on. Ending or failing anything else never touches a code:
 * only a full refund or a chargeback stops one (ADR 0003). Subscription events change
 * only the subscriptions table, which switches tools on and off.
 */
export async function handleStripeEvent(
  event: Stripe.Event,
  context: { siteOrigin: string; includedCodesPerMonth: IncludedCodesResolver },
): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      if (event.data.object.mode === "subscription") {
        await fulfillSubscriptionCheckout(event.data.object.id);
        return;
      }
      const result = await fulfillCheckoutSession(event.data.object.id);
      // Confirmation + receipt, once per order. A failed send fails the webhook, so Stripe retries.
      if (result.state === "paid" || result.state === "paid-pack") {
        await sendPurchaseConfirmation(event.data.object.id, context.siteOrigin);
      }
      return;
    }
    case "checkout.session.expired":
      await serviceSupabase()
        .from("orders")
        .update({ status: "expired" })
        .eq("stripe_checkout_session_id", event.data.object.id)
        .eq("status", "open");
      return;
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed":
      // Status only: tools on or off. Codes are never touched here.
      await syncSubscription(event.data.object.id);
      return;
    case "invoice.upcoming":
      // A reminder email before every renewal charge (codex rule 3). Never touches a code.
      await sendRenewalReminder(event.data.object, context.siteOrigin);
      return;
    case "invoice.paid":
      await recordPaidInvoice(event.data.object.id, context.includedCodesPerMonth);
      return;
    case "charge.refunded": {
      const charge = event.data.object;
      if (!charge.refunded) return; // partial refund: the code keeps working
      await setOrderStatusByPaymentIntent(charge.payment_intent, "refunded");
      return;
    }
    case "charge.dispute.created":
      await setOrderStatusByPaymentIntent(event.data.object.payment_intent, "disputed");
      return;
    case "charge.dispute.closed": {
      const dispute = event.data.object;
      // warning_closed: an inquiry that never became a chargeback, so the money stayed with us.
      if (dispute.status === "won" || dispute.status === "warning_closed")
        await setOrderStatusByPaymentIntent(dispute.payment_intent, "paid");
      return;
    }
  }
}

async function setOrderStatusByPaymentIntent(
  paymentIntent: string | Stripe.PaymentIntent | null,
  status: "refunded" | "disputed" | "paid",
) {
  const id = typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id;
  if (!id) return;
  // A subscription invoice: its unused included codes go away, codes made from them stop.
  if (await setInvoiceStatusByPaymentIntent(id, status)) return;
  const { data } = await serviceSupabase()
    .from("orders")
    .update({ status })
    .eq("stripe_payment_intent_id", id)
    .select("id, code_id, sku")
    .maybeSingle<{ id: string; code_id: string | null; sku: string }>();
  if (!data) return;

  // A pack: unused credits go away, and the codes made from this pack stop (ADR 0003).
  // Codes from other packs or single purchases are never touched.
  if (isPackSku(data.sku)) {
    if (status === "paid") await restoreDisputedPackCredits(data.id);
    else await revokePackCredits(data.id, status === "refunded" ? "pack_refunded" : "pack_disputed");
    for (const codeId of await codeIdsFromPack(data.id)) {
      if (status === "paid") await restoreDisputedCode(codeId);
      else await stopCodeForPayment(codeId, status);
    }
    return;
  }

  if (!data.code_id) return;
  if (status === "paid") await restoreDisputedCode(data.code_id);
  else await stopCodeForPayment(data.code_id, status);
}
