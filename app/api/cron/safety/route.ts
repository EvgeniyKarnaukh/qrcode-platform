import { connection } from "next/server";
import { optionalEnv } from "@/modules/core/server";
import { runDailySafetyJob } from "@/modules/safety/server";

export const maxDuration = 300;

/**
 * Daily safety job (vercel.json cron): rechecks every working link code with
 * Google and emails the admin the report summary. Vercel calls it with
 * `Authorization: Bearer $CRON_SECRET`; without the secret set it never runs.
 */
export async function GET(request: Request) {
  await connection(); // never prerender: the job must run on each call
  const secret = optionalEnv("CRON_SECRET");
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Not found", { status: 404 });
  }
  const result = await runDailySafetyJob();
  return Response.json(result);
}
