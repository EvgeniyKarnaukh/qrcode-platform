import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/modules/i18n";

/**
 * The language we write to a person in. It lives in Supabase user metadata as `lang`, because the
 * sign-in email is sent by Supabase itself and its template can read nothing else of ours
 * (supabase/templates). Only a preference: never use it to decide access.
 */
export async function getUserLanguage(userId: string, fallback: Locale = DEFAULT_LOCALE): Promise<Locale> {
  return (await storedLanguage(userId)) ?? fallback;
}

async function storedLanguage(userId: string): Promise<Locale | null> {
  const { data, error } = await serviceSupabase().auth.admin.getUserById(userId);
  if (error) throw new Error(`user language failed: ${error.message}`);
  const lang = data.user?.user_metadata?.lang;
  return isLocale(lang) ? lang : null;
}

/** Remembers the language of a purchase, unless the person already signed in with another one. */
export async function rememberPurchaseLanguage(userId: string, locale: Locale): Promise<void> {
  if ((await storedLanguage(userId)) === null) await saveLanguage(userId, locale);
}

/** The sign-in page's language wins: it is what the person reads right now. */
export async function rememberSignInLanguage(email: string, locale: Locale): Promise<void> {
  const { data, error } = await serviceSupabase().rpc("billing_user_id_by_email", { p_email: email });
  if (error) throw new Error(`account lookup failed: ${error.message}`);
  if (data && (await storedLanguage(data as string)) !== locale) await saveLanguage(data as string, locale);
}

async function saveLanguage(userId: string, locale: Locale): Promise<void> {
  const { error } = await serviceSupabase().auth.admin.updateUserById(userId, { user_metadata: { lang: locale } });
  if (error) throw new Error(`save user language failed: ${error.message}`);
}
