import "server-only";
import { headers } from "next/headers";
import { DEFAULT_LOCALE, isLocale, PAGE_LOCALE_HEADER, type Locale } from "@/modules/i18n";

/** Language of the page a server action was called from. Set by proxy.ts, never taken from the browser. */
export async function actionLocale(): Promise<Locale> {
  const value = (await headers()).get(PAGE_LOCALE_HEADER);
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
