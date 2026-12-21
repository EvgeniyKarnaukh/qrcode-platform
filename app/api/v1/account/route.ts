import { connection } from "next/server";
import { getAccount, withCaller } from "@/modules/api/server";

/** GET /api/v1/account: credits and today's API usage. */
export async function GET(request: Request) {
  await connection();
  return withCaller(request, (caller) => getAccount(caller));
}
