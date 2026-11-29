import { NextResponse, type NextRequest } from "next/server";
import { signOut } from "@/modules/auth/server";

export async function POST(request: NextRequest) {
  await signOut();
  return NextResponse.redirect(new URL("/", request.nextUrl.origin), { status: 303 });
}
