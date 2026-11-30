import { timingSafeEqual } from "node:crypto";
import { sendWeeklyDigests } from "@/modules/analytics/server";
import { optionalEnv } from "@/modules/core/server";
import { site } from "@/app/_lib/site";

export const maxDuration = 300;

/**
 * Weekly scan digest, Mondays 08:00 UTC (vercel.json). Vercel Cron sends
 * `Authorization: Bearer $CRON_SECRET`; without CRON_SECRET the route refuses to run.
 * Links in the email point at the public site, or at this deployment on previews.
 */
export async function GET(request: Request) {
  const secret = optionalEnv("CRON_SECRET");
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  if (!secret || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const origin = process.env.VERCEL_ENV === "production" ? site.url : new URL(request.url).origin;
  const result = await sendWeeklyDigests(origin);
  console.info("[analytics] weekly digest", JSON.stringify(result));
  return Response.json(result);
}
