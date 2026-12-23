import "server-only";
import { restoreDisputedCode, stopCodeForPayment } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";
import { isPackSku } from "../domain/catalog.ts";
import { paymentStateOf, type PaymentState } from "../domain/payment-state.ts";
import { codeIdsPaidFrom, restoreDisputedCredits, revokeInvoiceCredits, revokePackCredits } from "./credits.ts";
import { isMissing, stripe } from "./stripe.ts";

/**
 * What a refund, a dispute or a won dispute does to a purchase (ADR 0003).
 *
 * Stripe delivers events late, twice and in any order, so an event only says "look at this payment".
 * What happens is decided by the payment as Stripe has it now. After every change Stripe is asked
 * again: of two deliveries racing, whichever writes last also looks last, so the final state wins.
 */

/** The payment as Stripe has it now. Null when Stripe erased it (a data deletion request). */
async function currentPaymentState(paymentIntentId: string): Promise<PaymentState | null> {
  try {
    const [intent, disputes] = await Promise.all([
      stripe().paymentIntents.retrieve(paymentIntentId, { expand: ["latest_charge"] }),
      stripe().disputes.list({ payment_intent: paymentIntentId, limit: 100 }),
    ]);
    const charge = typeof intent.latest_charge === "object" ? intent.latest_charge : null;
    return paymentStateOf({ refunded: charge?.refunded === true, disputes: disputes.data.map((d) => d.status) });
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

/** Times one call follows a payment that changes while it works, before Stripe is told to retry. */
const SETTLE_ROUNDS = 4;

/**
 * Brings the purchase paid by this payment to the state Stripe reports, and returns that state.
 * `reported` is what the event says; it counts only if Stripe no longer has the payment. Payments
 * that are not ours change nothing. Throws when any step failed, so the webhook is retried; a
 * repeat finishes what an interrupted call left.
 */
export async function settlePayment(paymentIntentId: string, reported: PaymentState): Promise<PaymentState> {
  let applied: PaymentState | null = null;
  for (let round = 0; round < SETTLE_ROUNDS; round++) {
    const state = (await currentPaymentState(paymentIntentId)) ?? reported;
    if (state === applied) return state;
    if (!(await applyPaymentState(paymentIntentId, state))) return state;
    applied = state;
  }
  throw new Error(`payment ${paymentIntentId} kept changing while it was settled`);
}

/**
 * For the moment a purchase was just delivered: the refund or dispute may have come first, when no
 * order knew this payment yet, and its event is gone. Checked after delivery, never before: a
 * refund made after this check finds the order through its own event.
 */
export async function settleAfterDelivery(paymentIntentId: string | null | undefined): Promise<PaymentState> {
  if (!paymentIntentId) return "paid";
  const state = (await currentPaymentState(paymentIntentId)) ?? "paid";
  return state === "paid" ? state : settlePayment(paymentIntentId, state);
}

/** False if the payment is not a purchase of ours. */
async function applyPaymentState(paymentIntentId: string, status: PaymentState): Promise<boolean> {
  // A subscription invoice: its unused included codes go away, codes made from them stop.
  if (await applyToInvoice(paymentIntentId, status)) return true;
  const { data, error } = await serviceSupabase()
    .from("orders")
    .update({ status })
    .eq("stripe_payment_intent_id", paymentIntentId)
    .select("id, code_id, sku")
    .maybeSingle<{ id: string; code_id: string | null; sku: string }>();
  if (error) throw new Error(`update order status failed: ${error.message}`);
  if (!data) return false;

  // A pack: unused credits go away, and the codes made from this pack stop.
  // Codes from other packs or single purchases are never touched.
  if (isPackSku(data.sku)) {
    if (status === "paid") await restoreDisputedCredits({ order_id: data.id });
    else await revokePackCredits(data.id, status === "refunded" ? "pack_refunded" : "pack_disputed");
    await applyToCodes(await codeIdsPaidFrom({ order_id: data.id }), status);
  } else if (data.code_id) {
    await applyToCodes([data.code_id], status);
  }
  return true;
}

/** The same rule for a subscription invoice (ADR 0009). False if the payment is not one of ours. */
async function applyToInvoice(paymentIntentId: string, status: PaymentState): Promise<boolean> {
  const { data, error } = await serviceSupabase()
    .from("subscription_invoices")
    .update({ status })
    .eq("stripe_payment_intent_id", paymentIntentId)
    .select("id")
    .maybeSingle<{ id: string }>();
  if (error) throw new Error(`update invoice status failed: ${error.message}`);
  if (!data) return false;
  if (status === "paid") await restoreDisputedCredits({ subscription_invoice_id: data.id });
  else await revokeInvoiceCredits(data.id, status === "refunded" ? "subscription_refunded" : "subscription_disputed");
  await applyToCodes(await codeIdsPaidFrom({ subscription_invoice_id: data.id }), status);
  return true;
}

async function applyToCodes(codeIds: string[], status: PaymentState) {
  for (const codeId of codeIds) {
    if (status === "paid") await restoreDisputedCode(codeId);
    else await stopCodeForPayment(codeId, status);
  }
}
