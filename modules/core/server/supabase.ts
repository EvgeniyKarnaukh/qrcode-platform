import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireEnv } from "./env.ts";

let service: SupabaseClient | undefined;

/**
 * Supabase with the secret key. Bypasses row level security, so call it only
 * after the caller checked who the user is. Never import it into client code.
 */
export function serviceSupabase(): SupabaseClient {
  service ??= createClient(supabaseUrl(), requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return service;
}

export const supabaseUrl = () => requireEnv("NEXT_PUBLIC_SUPABASE_URL");
export const supabasePublishableKey = () => requireEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
