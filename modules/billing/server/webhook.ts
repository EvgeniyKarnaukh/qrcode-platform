import "server-only";
import type Stripe from "stripe";
import { serviceSupabase, requireEnv } from "@/modules/core/server";
import { paymentStateOf, type PaymentState } from "../domain/payment-state.ts";
import { fulfillCheckoutSession } from "./checkout.ts";
import { sendPurchaseConfirmation } from "./receipts.ts";
import { sendRenewalReminder } from "./renewal.ts";
import { settlePayment } from "./settlement.ts";
import { stripe } from "./stripe.ts";
import {
  fulfillSubscriptionCheckout,
  recordPaidInvoice,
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
    case "checkout.session.expired": {
      const { error } = await serviceSupabase()
        .from("orders")
        .update({ status: "expired" })
        .eq("stripe_checkout_session_id", event.data.object.id)
        .eq("status", "open");
      if (error) throw new Error(`expire order failed: ${error.message}`);
      return;
    }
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
      await settle(charge.payment_intent, "refunded");
      return;
    }
    case "charge.dispute.created":
    case "charge.dispute.closed": {
      const dispute = event.data.object;
      await settle(dispute.payment_intent, paymentStateOf({ refunded: false, disputes: [dispute.status] }));
      return;
    }
  }
}

/** See settlePayment: the event names the payment, Stripe's current answer decides. */
async function settle(paymentIntent: string | Stripe.PaymentIntent | null, reported: PaymentState) {
  const id = typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id;
  if (id) await settlePayment(id, reported);
}
