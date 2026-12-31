import {retryPageDeliveries,pageFormsEnabled,cleanCalendarBookings} from "@/modules/pages/server";
import {connectionsEnabled,deliverConnections} from "@/modules/connections/server";
import { timingSafeEqual } from "node:crypto";
import { drainEdgeQueue, reconcileEdge } from "@/modules/codes/server";
import { advanceDomains, recheckActiveDomains } from "@/modules/domains/server";

/**
 * Scheduled jobs that keep Cloudflare KV equal to Supabase (ADR 0006).
 * - ?job=retry      every 10 minutes, from the redirect Worker's cron
 * - ?job=reconcile  daily, from Vercel Cron (vercel.json) and the Worker as a backup
 * Customer domains (ADR 0015) are checked on the same schedule; they never change the result.
 * Both send `Authorization: Bearer $CRON_SECRET`.
 */
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return new Response("unauthorized", { status: 401 });
  const job = new URL(request.url).searchParams.get("job") ?? "reconcile";
  if (job !== "retry" && job !== "reconcile") return new Response("unknown job", { status: 400 });

  try {
    const result = job === "retry" ? await drainEdgeQueue() : await reconcileEdge();
    try {
      await (job === "retry" ? advanceDomains() : recheckActiveDomains());
    } catch (error) {
      console.error("[cron] domain checks failed", error);
    }
    if(job==="retry"&&pageFormsEnabled())try{await retryPageDeliveries();}catch{console.error("[cron] page delivery retry failed");}
    if(job==="retry"&&pageFormsEnabled()&&connectionsEnabled())try{await deliverConnections();}catch{console.error("[cron] connection delivery retry failed");}
    if(job==="retry")try{await cleanCalendarBookings();}catch{console.error("[cron] calendar cleanup failed");}
    return Response.json(result, { status: result.ok ? 200 : 500 });
  } catch (error) {
    console.error(`[cron] edge-sync ${job} failed`, error);
    return Response.json({ job, ok: false }, { status: 500 });
  }
}

function authorized(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const given = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
