import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { serviceSupabase } from "@/modules/core/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { hasPermission, type AccountContext } from "@/modules/workspaces/server";
import { KEY_DISPLAY_LENGTH, KEY_PREFIX, MAX_KEYS_PER_ACCOUNT, normalizeKeyName } from "../domain/api.ts";

export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

export interface ApiKeySummary {
  id: string;
  name: string;
  displayPrefix: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export type KeyError = "notAllowed" | "noApiPlan" | "badName" | "tooMany" | "notFound" | "failed";
export type KeyResult<T = object> = ({ ok: true } & T) | { ok: false; error: KeyError };

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

/** Active keys of the account, newest first. The secret part is never stored, so never shown. */
export async function listApiKeys(context: AccountContext): Promise<ApiKeySummary[]> {
  if (!hasPermission(context, "api.manage")) return [];
  const { data, error } = await serviceSupabase()
    .from("api_keys")
    .select("id, name, display_prefix, created_at, last_used_at")
    .eq("account_id", context.accountId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false })
    .returns<{ id: string; name: string; display_prefix: string; created_at: string; last_used_at: string | null }[]>();
  if (error) throw new Error(`list api keys failed: ${error.message}`);
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    displayPrefix: r.display_prefix,
    createdAt: r.created_at,
    lastUsedAt: r.last_used_at,
  }));
}

/** Makes a key. The full key is returned once and never again. */
export async function createApiKey(context: AccountContext, name: unknown): Promise<KeyResult<{ key: string; summary: ApiKeySummary }>> {
  if (!hasPermission(context, "api.manage")) return { ok: false, error: "notAllowed" };
  const clean = normalizeKeyName(name);
  if (!clean) return { ok: false, error: "badName" };
  const entitlements = await getEntitlements(context.accountId);
  if (!can(entitlements, "api")) return { ok: false, error: "noApiPlan" };
  const existing = await listApiKeys(context);
  if (existing.length >= MAX_KEYS_PER_ACCOUNT) return { ok: false, error: "tooMany" };

  const key = `${KEY_PREFIX}${randomBytes(32).toString("base64url")}`;
  const { data, error } = await serviceSupabase()
    .from("api_keys")
    .insert({
      account_id: context.accountId,
      name: clean,
      display_prefix: key.slice(0, KEY_DISPLAY_LENGTH),
      key_hash: hashKey(key),
      created_by: context.userId,
    })
    .select("id, created_at")
    .single<{ id: string; created_at: string }>();
  if (error || !data) return { ok: false, error: "failed" };
  // Two requests at once can both see the last free place. Whoever counts last sees both keys, so the
  // limit holds; nobody was given this key yet, so it can go.
  if ((await listApiKeys(context)).length > MAX_KEYS_PER_ACCOUNT) {
    const undo = await serviceSupabase().from("api_keys").delete().eq("id", data.id);
    return { ok: false, error: undo.error ? "failed" : "tooMany" };
  }
  return {
    ok: true,
    key,
    summary: { id: data.id, name: clean, displayPrefix: key.slice(0, KEY_DISPLAY_LENGTH), createdAt: data.created_at, lastUsedAt: null },
  };
}

/** Stops a key at once. Revoked keys stay in the table for the record. */
export async function revokeApiKey(context: AccountContext, keyId: string): Promise<KeyResult> {
  if (!hasPermission(context, "api.manage")) return { ok: false, error: "notAllowed" };
  if (!isUuid(keyId)) return { ok: false, error: "notFound" };
  const { data, error } = await serviceSupabase()
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", keyId)
    .eq("account_id", context.accountId)
    .is("revoked_at", null)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: "failed" };
  return data ? { ok: true } : { ok: false, error: "notFound" };
}

/** The account and key id behind a raw key, or null for unknown or revoked keys. */
export async function findKey(key: string): Promise<{ keyId: string; accountId: string } | null> {
  const { data, error } = await serviceSupabase()
    .from("api_keys")
    .select("id, account_id, last_used_at")
    .eq("key_hash", hashKey(key))
    .is("revoked_at", null)
    .maybeSingle<{ id: string; account_id: string; last_used_at: string | null }>();
  if (error) throw new Error(`api key lookup failed: ${error.message}`);
  if (!data) return null;
  // last_used_at is informative: update at most once a minute per key.
  if (!data.last_used_at || Date.now() - Date.parse(data.last_used_at) > 60_000) {
    await serviceSupabase().from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  }
  return { keyId: data.id, accountId: data.account_id };
}

/** Requests the account made today (UTC), for the dashboard. */
export async function apiUsageToday(accountId: string): Promise<number> {
  const { data } = await serviceSupabase()
    .from("api_usage")
    .select("requests")
    .eq("account_id", accountId)
    .eq("day", new Date().toISOString().slice(0, 10))
    .maybeSingle<{ requests: number }>();
  return data?.requests ?? 0;
}
