import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { API_ERRORS, bearerKey, type ApiErrorCode } from "../domain/api.ts";
import { findKey } from "./keys.ts";

export interface ApiCaller {
  accountId: string;
  keyId: string;
  limit: number;
  used: number;
}

const BASE_HEADERS = { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8" };

function rateHeaders(caller: Pick<ApiCaller, "limit" | "used"> | null): Record<string, string> {
  if (!caller) return {};
  return {
    "X-RateLimit-Limit": String(caller.limit),
    "X-RateLimit-Remaining": String(Math.max(0, caller.limit - caller.used)),
  };
}

export function apiError(code: ApiErrorCode, caller: Pick<ApiCaller, "limit" | "used"> | null = null, details?: unknown): Response {
  const { status, message } = API_ERRORS[code];
  const headers: Record<string, string> = { ...BASE_HEADERS, ...rateHeaders(caller) };
  if (code === "unauthorized") headers["WWW-Authenticate"] = 'Bearer realm="ltqr"';
  if (code === "rate_limited") headers["Retry-After"] = String(secondsToUtcMidnight());
  return new Response(JSON.stringify({ error: { code, message, ...(details ? { details } : {}) } }), { status, headers });
}

export function apiJson(body: unknown, caller: ApiCaller, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...BASE_HEADERS, ...rateHeaders(caller) } });
}

function secondsToUtcMidnight(now = new Date()): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((next - now.getTime()) / 1000));
}

/**
 * Checks the key, the plan and the daily limit, and counts the request. Returns the caller
 * or a ready error response. The account must have the "api" feature (Agency) right now:
 * when the plan ends, keys stop working, codes do not (ADR 0003).
 */
export async function authenticate(request: Request): Promise<ApiCaller | Response> {
  const key = bearerKey(request.headers.get("authorization"));
  if (!key) return apiError("unauthorized");
  try {
    const found = await findKey(key);
    if (!found) return apiError("unauthorized");
    const entitlements = await getEntitlements(found.accountId);
    if (!can(entitlements, "api")) return apiError("plan_required");
    const limit = entitlements.limits.apiRequestsPerDay;
    const { data, error } = await serviceSupabase().rpc("api_take_request", {
      p_account: found.accountId,
      p_day: new Date().toISOString().slice(0, 10),
      p_limit: limit,
    });
    if (error) throw new Error(error.message);
    const used = Number(data);
    if (used < 0) return apiError("rate_limited", { limit, used: limit });
    return { accountId: found.accountId, keyId: found.keyId, limit, used };
  } catch (error) {
    console.error("[api] authenticate failed", error);
    return apiError("server_error");
  }
}

/** Parses a JSON body; null when it is missing, too big or not JSON. */
export async function readJson(request: Request, maxBytes = 64 * 1024): Promise<unknown | null> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > maxBytes) return null;
  try {
    const text = await request.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Runs a v1 handler for an authenticated caller; any crash becomes a 500 JSON error. */
export async function withCaller(request: Request, handler: (caller: ApiCaller) => Promise<Response>): Promise<Response> {
  const caller = await authenticate(request);
  if (caller instanceof Response) return caller;
  try {
    return await handler(caller);
  } catch (error) {
    console.error("[api] handler failed", error);
    return apiError("server_error", caller);
  }
}
