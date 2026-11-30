import { setDigestEnabled, verifyUnsubscribeToken } from "@/modules/analytics/server";

/**
 * Stops the weekly digest without signing in. POST only, so mail scanners that
 * open links cannot unsubscribe anyone: mail apps call it for one-click
 * unsubscribe (RFC 8058), and the confirm button on /digest/unsubscribe posts here.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const form = await request.formData().catch(() => null);
  const userId = String(form?.get("u") ?? url.searchParams.get("u") ?? "");
  const token = String(form?.get("t") ?? url.searchParams.get("t") ?? "");
  const fromPage = form?.get("from") === "page";

  const valid = verifyUnsubscribeToken(userId, token);
  const done = valid && (await setDigestEnabled(userId, false));
  if (!fromPage) return new Response(null, { status: done ? 204 : 400 });
  const back = new URL("/digest/unsubscribe", url.origin);
  back.searchParams.set("status", done ? "done" : "invalid");
  return Response.redirect(back, 303);
}
