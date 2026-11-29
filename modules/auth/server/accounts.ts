import "server-only";
import { serviceSupabase } from "@/modules/core/server";

/**
 * Account for a buyer who paid without signing in: finds it by email or creates it.
 * The buyer signs in later with a one-time link to the same email.
 */
export async function ensureAccountForEmail(email: string): Promise<string> {
  const db = serviceSupabase();
  const existing = await db.rpc("billing_user_id_by_email", { p_email: email });
  if (existing.error) throw new Error(`account lookup failed: ${existing.error.message}`);
  if (existing.data) return existing.data as string;

  const created = await db.auth.admin.createUser({ email, email_confirm: true });
  if (created.data.user) return created.data.user.id;

  // Lost a race with a parallel request (webhook and success page): read again.
  const again = await db.rpc("billing_user_id_by_email", { p_email: email });
  if (again.data) return again.data as string;
  throw new Error(`account create failed: ${created.error?.message ?? "unknown"}`);
}
