import { connection } from "next/server";
import { optionalEnv } from "@/modules/core/server";
import { runFilesJob } from "@/modules/files/server";

export const maxDuration = 300;

/** Nightly logo storage job (vercel.json cron, ADR 0013). Vercel sends `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  await connection(); // never prerender: the job must run on each call
  const secret = optionalEnv("CRON_SECRET");
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Not found", { status: 404 });
  }
  const result = await runFilesJob();
  return Response.json(result, { status: result.ok ? 200 : 500 });
}
