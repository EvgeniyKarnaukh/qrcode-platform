import { formatDate, type Locale } from "@/modules/i18n";

/** Date and time of a cancellation, in Ireland, where the 14 days are counted. */
export const cancelledAt = (locale: Locale, iso: string) =>
  formatDate(locale, iso, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Dublin" });
