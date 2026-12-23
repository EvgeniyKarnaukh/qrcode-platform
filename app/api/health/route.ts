import { connection } from "next/server";
import { edgeHealth } from "@/modules/codes/server";
import { fileStorageHealth } from "@/modules/files/server";

/**
 * Public health check for uptime monitors. 200 when the database answers, no KV
 * write is stuck for over an hour and the daily reconciliation ran in the last
 * 26 hours; 503 otherwise. `files` says where logos come from (ADR 0013); it never makes the check
 * fail, because the database copy serves them when R2 does not answer. Shows counts only, never codes or links.
 */
export async function GET() {
  await connection();
  const files = fileStorageHealth();
  let health;
  try {
    health = await edgeHealth();
  } catch {
    health = { ok: false, database: false };
  }
  return Response.json({ ...health, files: await files }, { status: health.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
