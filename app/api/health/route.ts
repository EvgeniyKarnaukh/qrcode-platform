import { connection } from "next/server";
import { edgeHealth } from "@/modules/codes/server";

/**
 * Public health check for uptime monitors. 200 when the database answers, no KV
 * write is stuck for over an hour and the daily reconciliation ran in the last
 * 26 hours; 503 otherwise. Shows counts only, never codes or links.
 */
export async function GET() {
  await connection();
  let health;
  try {
    health = await edgeHealth();
  } catch {
    health = { ok: false, database: false };
  }
  return Response.json(health, { status: health.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
