import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Locale } from "@/modules/i18n";
import { rememberSignInLanguage } from "./language.ts";
import { supabasePublishableKey, supabaseUrl } from "@/modules/core/server";

/** Supabase client that acts as the signed-in visitor (row level security applies). */
export async function userSupabase() {
  // Supabase Auth reads the clock (Date.now) to check the session. With Cache Components that is
  // not allowed while a page is prerendered, so wait for the real request first.
  await connection();
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are read-only there; proxy.ts refreshes them.
        }
      },
    },
  });
}

export interface CurrentUser {
  id: string;
  email: string;
  /** True once the person proved they own the email (opened a sign-in or confirmation link). */
  emailConfirmed?: boolean;
}

/** The signed-in user, verified with Supabase Auth, or null. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await userSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "", emailConfirmed: Boolean(data.user.email_confirmed_at) };
}

/** Sends a one-time sign-in link. The link comes back to /auth/callback in the same browser. */
export async function sendSignInLink(email: string, redirectTo: string, locale: Locale) {
  // Before sending: the email template reads the stored language. A failure only costs the translation.
  await rememberSignInLanguage(email, locale).catch((error) => console.error("[auth] language not saved", error));
  const supabase = await userSupabase();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo, shouldCreateUser: true, data: { lang: locale } },
  });
  return error ? { ok: false as const, error: error.message } : { ok: true as const };
}

export async function exchangeSignInCode(code: string) {
  const supabase = await userSupabase();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return !error;
}

export async function signOut() {
  const supabase = await userSupabase();
  await supabase.auth.signOut();
}
