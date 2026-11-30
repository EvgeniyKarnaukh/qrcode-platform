import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { optionalEnv, requireEnv, serviceSupabase } from "@/modules/core/server";

/** Weekly digest is on unless the user turned it off. */
export async function getDigestEnabled(userId: string): Promise<boolean> {
  const { data } = await serviceSupabase()
    .from("analytics_digest_settings")
    .select("weekly_digest")
    .eq("user_id", userId)
    .maybeSingle<{ weekly_digest: boolean }>();
  return data?.weekly_digest ?? true;
}

export async function setDigestEnabled(userId: string, enabled: boolean): Promise<boolean> {
  const { error } = await serviceSupabase()
    .from("analytics_digest_settings")
    .upsert({ user_id: userId, weekly_digest: enabled }, { onConflict: "user_id" });
  if (error) console.error(`[analytics] digest setting failed: ${error.message}`);
  return !error;
}

/** Marks a week as sent so a repeated cron run does not send it again. */
export async function markDigestSent(userId: string, week: string): Promise<void> {
  const { error } = await serviceSupabase()
    .from("analytics_digest_settings")
    .upsert({ user_id: userId, last_sent_week: week }, { onConflict: "user_id" });
  if (error) console.error(`[analytics] mark digest failed: ${error.message}`);
}

/**
 * Unsubscribe links work without signing in, so they carry an HMAC of the
 * user id. DIGEST_SIGNING_SECRET is preferred; without it the key is derived
 * from the Supabase secret key (rotating that key invalidates old links).
 */
function signingKey(): string {
  return optionalEnv("DIGEST_SIGNING_SECRET") ?? `digest:${requireEnv("SUPABASE_SECRET_KEY")}`;
}

export function unsubscribeToken(userId: string): string {
  return createHmac("sha256", signingKey()).update(`unsubscribe:${userId}`).digest("base64url");
}

export function verifyUnsubscribeToken(userId: string, token: string): boolean {
  if (!/^[0-9a-f-]{36}$/i.test(userId) || typeof token !== "string") return false;
  const expected = Buffer.from(unsubscribeToken(userId));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
