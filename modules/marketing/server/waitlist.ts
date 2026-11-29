import "server-only";
import { err, ok, type Result } from "@/modules/core";
import { serviceSupabase } from "@/modules/core/server";
import type { WaitlistSignup } from "../domain/waitlist.ts";

/**
 * Saves a sign-up. Signing up twice for the same plan only refreshes the row,
 * so the answer never tells anyone whether an email is already on the list.
 */
export async function joinWaitlist(signup: WaitlistSignup, source: string): Promise<Result<void, string>> {
  const { error } = await serviceSupabase()
    .from("waitlist_signups")
    .upsert(
      {
        email: signup.email,
        plan: signup.plan,
        period: signup.period,
        company: signup.company,
        source: source.slice(0, 64),
        consented_at: new Date().toISOString(),
      },
      { onConflict: "email,plan" },
    );
  return error ? err(error.message) : ok(undefined);
}
