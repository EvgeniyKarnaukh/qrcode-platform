import { connection } from "next/server";
import { getCode, updateCode, withCaller } from "@/modules/api/server";

/** GET /api/v1/codes/{id} */
export async function GET(request: Request, { params }: RouteContext<"/api/v1/codes/[id]">) {
  await connection();
  const { id } = await params;
  return withCaller(request, (caller) => getCode(caller, id));
}

/** PATCH /api/v1/codes/{id}: destination, name, archived. The printed code never changes. */
export async function PATCH(request: Request, { params }: RouteContext<"/api/v1/codes/[id]">) {
  await connection();
  const { id } = await params;
  return withCaller(request, (caller) => updateCode(caller, id, request));
}
