import { connection } from "next/server";
import { createCodes, listCodes, withCaller } from "@/modules/api/server";

/** GET /api/v1/codes: the account's codes, newest first, paged with `cursor`. */
export async function GET(request: Request) {
  await connection();
  return withCaller(request, (caller) => listCodes(caller, new URL(request.url)));
}

/** POST /api/v1/codes: permanent codes from the account's credits, all or nothing. */
export async function POST(request: Request) {
  await connection();
  return withCaller(request, (caller) => createCodes(caller, request));
}
