import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, href, PAGE_LOCALE_HEADER, splitLocale } from "@/modules/i18n";

/**
 * 1. Languages: pages live under app/[lang]. English has no prefix, so /create is served from
 *    /en/create, and /en/create redirects to /create. Other languages keep theirs (/de/create).
 *    No redirect by browser language: the visitor picks the language.
 * 2. Keeps the Supabase sign-in cookie fresh on pages that use it (an optimistic refresh only:
 *    every page and action checks the user itself).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale, path, prefixed } = splitLocale(pathname);
  // Server actions cannot read the [lang] segment: they get the page language here (app/_lib/action-locale.ts).
  request.headers.set(PAGE_LOCALE_HEADER, locale);

  if (prefixed && locale === DEFAULT_LOCALE) {
    return NextResponse.redirect(new URL(`${href(locale, path)}${search}`, request.url), 308);
  }

  const rewrite = prefixed ? null : new URL(`/${DEFAULT_LOCALE}${path === "/" ? "" : path}${search}`, request.url);
  const pass = () => (rewrite ? NextResponse.rewrite(rewrite, { request }) : NextResponse.next({ request }));

  if (!needsSession(path)) return pass();
  return refreshSession(request, pass);
}

const SESSION_PATHS = ["/dashboard", "/create", "/packs", "/admin", "/invite", "/transfer"];

function needsSession(path: string): boolean {
  return SESSION_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
}

async function refreshSession(request: NextRequest, pass: () => NextResponse): Promise<NextResponse> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return pass();

  let response = pass();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass();
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  // Every page, but not route handlers (/api, /auth, /qr), Next internals or files like /favicon.ico.
  matcher: ["/((?!api/|auth/|qr/|_next/|_vercel/|.*\\.[a-zA-Z0-9]+$).*)"],
};
