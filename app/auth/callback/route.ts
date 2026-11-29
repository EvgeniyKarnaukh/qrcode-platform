import { NextResponse, type NextRequest } from "next/server";
import { exchangeSignInCode } from "@/modules/auth/server";
import { safeNextPath } from "../../_lib/origin";

/** The one-time email link lands here; Supabase adds ?code=… (PKCE). */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNextPath(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  if (code && (await exchangeSignInCode(code))) {
    return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL(`/login?error=link&next=${encodeURIComponent(next)}`, url.origin));
}
