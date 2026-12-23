/**
 * Formatting helpers. Never glue sentences together from pieces: put the whole sentence in the
 * messages file with {placeholders}, so translators can reorder words.
 */
import type { Locale } from "./locales.ts";

/** Locale for Intl. Our Portuguese is European; plain "pt" means Brazil to Intl ("€ 29", not "29 €"). */
export function intlLocale(locale: Locale): string {
  return locale === "pt" ? "pt-PT" : locale;
}

/** Fills {name} placeholders. Unknown placeholders are left as they are, so a typo is visible. */
export function format(message: string, values: Record<string, string | number>): string {
  return message.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/**
 * Like format, but values can be anything (for example a <strong> element), so markup stays inside
 * one translatable sentence: formatParts(t.sent, { email: <strong>{email}</strong> }).
 */
export function formatParts<T>(message: string, values: Record<string, T>): (string | T)[] {
  return message.split(/(\{\w+\})/).filter(Boolean).map((part) => {
    const key = /^\{(\w+)\}$/.exec(part)?.[1];
    return key !== undefined && key in values ? values[key] : part;
  });
}

/** Plural forms by CLDR category. English needs one/other; other languages may add few, many, zero, two. */
export type PluralForms = { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>;

/** Picks the right plural form and fills {count}: plural("en", 3, { one: "{count} code", other: "{count} codes" }). */
export function plural(locale: Locale, count: number, forms: PluralForms, values: Record<string, string | number> = {}): string {
  const rule = new Intl.PluralRules(intlLocale(locale)).select(count);
  const message = (count === 0 ? forms.zero : undefined) ?? forms[rule] ?? forms.other;
  return format(message, { count: formatNumber(locale, count), ...values });
}

export function formatNumber(locale: Locale, value: number): string {
  return new Intl.NumberFormat(intlLocale(locale)).format(value);
}

/** €29 rather than €29.00; cents only when there are any. Amount is in minor units (cents). */
export function formatPrice(locale: Locale, amountMinor: number, currency = "EUR"): string {
  const value = amountMinor / 100;
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency,
    // "29 €" in Ukrainian too: the default there is "29 EUR", unlike every price in our texts.
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** "29 November 2026" style; pass Intl options for another style. Always UTC so server and browser agree. */
export function formatDate(locale: Locale, date: Date | string, options: Intl.DateTimeFormatOptions = {}): string {
  const value = typeof date === "string" ? new Date(date) : date;
  const text = value.toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC", ...options });
  // Ukrainian dates end with "р." (year), which doubles the full stop at the end of a sentence.
  return locale === "uk" ? text.replace(/\s?р\.$/, "") : text;
}
