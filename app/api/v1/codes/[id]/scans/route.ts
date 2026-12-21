import { connection } from "next/server";
import { getScans, withCaller } from "@/modules/api/server";

/** GET /api/v1/codes/{id}/scans?days=7|30|90: daily counts, countries, devices (UTC). */
export async function GET(request: Request, { params }: RouteContext<"/api/v1/codes/[id]/scans">) {
  await connection();
  const { id } = await params;
  return withCaller(request, (caller) => getScans(caller, id, new URL(request.url)));
}
