import { SKUS } from "@/modules/billing";
import { formatPrice, type Locale } from "@/modules/i18n";

/** Price of one permanent code, incl. VAT, written the way the page language writes it: €29, 29 €, € 29. */
export function singlePrice(locale: Locale): string {
  const { amount, currency } = SKUS.permanent_single;
  return formatPrice(locale, amount, currency.toUpperCase());
}
