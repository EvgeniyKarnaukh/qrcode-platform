import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, href, isLocale } from "@/modules/i18n";
import { signOut } from "@/modules/auth/server";

export async function POST(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang");
  await signOut();
  return NextResponse.redirect(new URL(href(isLocale(lang) ? lang : DEFAULT_LOCALE, "/"), request.nextUrl.origin), { status: 303 });
}
