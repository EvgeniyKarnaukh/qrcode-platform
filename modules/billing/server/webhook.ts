import "server-only";
import type Stripe from "stripe";
import { serviceSupabase, requireEnv } from "@/modules/core/server";
import { restoreDisputedCode, stopCodeForPayment } from "@/modules/codes/server";
import { fulfillCheckoutSession } from "./checkout.ts";
import { stripe } from "./stripe.ts";

export function verifyStripeEvent(payload: string, signature: string): Stripe.Event {
  return stripe().webhooks.constructEvent(payload, signature, requireEnv("STRIPE_WEBHOOK_SECRET"));
}

/**
 * Stripe events we act on. Ending or failing anything else never touches a code:
 * only a full refund or a chargeback stops one (ADR 0003).
 */
export async function handleStripeEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await fulfillCheckoutSession(event.data.object.id);
      return;
    case "checkout.session.expired":
      await serviceSupabase()
        .from("orders")
        .update({ status: "expired" })
        .eq("stripe_checkout_session_id", event.data.object.id)
        .eq("status", "open");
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
      if (dispute.status === "won") await setOrderStatusByPaymentIntent(dispute.payment_intent, "paid");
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
  const { data } = await serviceSupabase()
    .from("orders")
    .update({ status })
    .eq("stripe_payment_intent_id", id)
    .select("code_id")
    .maybeSingle<{ code_id: string | null }>();
  if (!data?.code_id) return;
  if (status === "paid") await restoreDisputedCode(data.code_id);
  else await stopCodeForPayment(data.code_id, status);
}
