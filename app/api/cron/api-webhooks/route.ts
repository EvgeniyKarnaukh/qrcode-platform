import { connection } from "next/server";
import { optionalEnv } from "@/modules/core/server";
import { runDailyWebhooks } from "@/modules/api/server";

export const maxDuration = 300;

/** Daily `scans.daily` webhooks (vercel.json cron, Bearer CRON_SECRET). ADR 0011. */
export async function GET(request: Request) {
  await connection();
  const secret = optionalEnv("CRON_SECRET");
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Not found", { status: 404 });
  }
  return Response.json(await runDailyWebhooks());
}
