/** What a payment is worth now. Only `refunded` and `disputed` stop what it bought (ADR 0003). */
export type PaymentState = "paid" | "refunded" | "disputed";

/**
 * Dispute statuses that leave the money with us. `warning_closed` is an inquiry that never became
 * a chargeback. Every other status, `lost` included, means the bank took the money or may do so.
 */
const HARMLESS_DISPUTES = new Set(["won", "warning_closed"]);

/** `refunded` means in full: Stripe says false for a partial refund, and the code keeps working. */
export function paymentStateOf(payment: { refunded: boolean; disputes: string[] }): PaymentState {
  if (payment.refunded) return "refunded";
  return payment.disputes.every((status) => HARMLESS_DISPUTES.has(status)) ? "paid" : "disputed";
}
