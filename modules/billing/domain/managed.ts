import type { Locale } from "@/modules/i18n";

/**
 * Stripe Managed Payments (ADR 0014): Stripe's service Link is the seller of record. It adds the
 * right tax for the buyer's country, pays it, and sends the receipt and the invoice.
 * Bank transfer invoices always stay ours.
 */

/** Who sold an order. `axion`: we did, with our own VAT receipt. `link`: Link did, with theirs. */
export type OrderSeller = "axion" | "link";

/** STRIPE_MANAGED_PAYMENTS is off unless it says exactly "on", so a typo keeps the ordinary checkout. */
export const isManagedValue = (value: string | undefined): boolean => value?.trim().toLowerCase() === "on";

/** The seller is read from the finished session, never from the switch: it may have changed since. */
export const sellerOf = (session: { managed_payments?: { enabled: boolean } | null }): OrderSeller =>
  session.managed_payments?.enabled ? "link" : "axion";

/** Who sold what an invoice charges. On Link's invoices the issuer is Stripe itself, not our account. */
export const invoiceSeller = (invoice: { issuer?: { type: string } | null }): OrderSeller =>
  invoice.issuer?.type === "stripe" ? "link" : "axion";

/** Stripe Checkout has no Ukrainian; "auto" then follows the buyer's browser. */
const CHECKOUT_LOCALE: Record<Locale, "auto" | "en" | "de" | "fr" | "es" | "it" | "pt" | "nl" | "pl" | "tr"> = {
  en: "en", de: "de", fr: "fr", es: "es", it: "it", pt: "pt", nl: "nl", pl: "pl", uk: "auto", tr: "tr",
};

/**
 * The part of a Checkout Session that depends on the seller and the page language. Stripe refuses
 * our own tax ID collection (it always asks itself) and text by the pay button on a managed session.
 * The text repeats a consent the buyer has just given on our page in their own language, and that
 * is stored in the session metadata; so it is shown only where its English fits the page.
 */
export function sellerCheckoutParams(managed: boolean, locale: Locale, submitMessage: string) {
  return {
    locale: CHECKOUT_LOCALE[locale],
    // The Stripe account also serves qrcodeforfree.com: show the buyer the name they came for.
    branding_settings: { display_name: "Lifetime QR Code" },
    ...(managed
      ? { managed_payments: { enabled: true } }
      : {
          tax_id_collection: { enabled: true },
          ...(locale === "en" ? { custom_text: { submit: { message: submitMessage } } } : {}),
        }),
  };
}

/** A returning subscriber. A managed session updates name and address by itself and refuses the parameter. */
export function returningCustomerParams(managed: boolean, customer: string) {
  return managed ? { customer } : { customer, customer_update: { name: "auto" as const, address: "auto" as const } };
}
