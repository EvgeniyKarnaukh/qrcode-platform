import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { href, isLocale, type Locale } from "../domain/locales.ts";
import type { Catalog, Messages } from "../domain/messages.ts";

/** Language of the current page, from the [lang] segment. Server Components and metadata only. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return value;
}

/** Texts of one namespace in the current page's language: const t = await getMessages(pricing). */
export async function getMessages<T>(catalog: Catalog<T>): Promise<Messages<T>> {
  return catalog.load(await getLocale());
}

/** Link builder bound to the current language: const to = await getHref(); to("/create"). */
export async function getHref(): Promise<(path: string) => string> {
  const locale = await getLocale();
  return (path) => href(locale, path);
}
