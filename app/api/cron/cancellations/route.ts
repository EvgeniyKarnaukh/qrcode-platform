import { connection } from "next/server";
import { site } from "@/app/_lib/site";
import { runCancellationsJob } from "@/modules/billing/server";
import { optionalEnv } from "@/modules/core/server";

export const maxDuration = 300;

/** Daily: finishes refunds and confirmations that failed (vercel.json cron). Vercel sends `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  await connection(); // never prerender: the job must run on each call
  const secret = optionalEnv("CRON_SECRET");
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Not found", { status: 404 });
  }
  const origin = process.env.VERCEL_ENV === "production" ? site.url : new URL(request.url).origin;
  const result = await runCancellationsJob(origin);
  return Response.json(result, { status: result.ok ? 200 : 500 });
}
