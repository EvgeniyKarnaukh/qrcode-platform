import { NextResponse, type NextRequest } from "next/server";
import { userSupabase } from "@/modules/auth/server";
import { href, splitLocale } from "@/modules/i18n";
import { safeNextPath } from "../../_lib/origin";

/** The one-time email link lands here; Supabase adds ?code=… (PKCE). */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNextPath(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await userSupabase();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const destination = new URL(next, url.origin);
      // Email OTP confirms the address on the first sign-in. Existing confirmed
      // accounts have an earlier confirmation timestamp.
      const confirmed = Date.parse(data.user.email_confirmed_at ?? "");
      const signedIn = Date.parse(data.user.last_sign_in_at ?? "");
      if (Number.isFinite(confirmed) && Number.isFinite(signedIn) && Math.abs(signedIn - confirmed) < 5000) {
        destination.searchParams.set("__signup", "1");
      }
      return NextResponse.redirect(destination);
    }
  }
  return NextResponse.redirect(new URL(`${href(splitLocale(next).locale, "/login")}?error=link&next=${encodeURIComponent(next)}`, url.origin));
}
