import { connection } from "next/server";
import { optionalEnv } from "@/modules/core/server";
import { sendReviewInvitations } from "@/modules/reviews/server";

export const maxDuration = 300;

/** Daily: review invitations through Trustpilot (vercel.json cron). Vercel sends `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  await connection(); // never prerender: the job must run on each call
  const secret = optionalEnv("CRON_SECRET");
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Not found", { status: 404 });
  }
  const result = await sendReviewInvitations();
  return Response.json(result, { status: result.ok ? 200 : 500 });
}
