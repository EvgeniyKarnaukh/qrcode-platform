/** core (server only): settings, the Supabase service client and ops alerts. */
export { alertOps } from "./server/alert.ts";
export { optionalEnv, requireEnv } from "./server/env.ts";
export { serviceSupabase, supabasePublishableKey, supabaseUrl } from "./server/supabase.ts";
