import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { getCurrentUser, type CurrentUser } from "./session.ts";

/**
 * Admin access. Admins are listed in `admin_members` (added by SQL, see the
 * migration header). A visitor who is not an admin gets a 404 from /admin,
 * so the panel's existence is not advertised.
 */
export async function isAdminUser(userId: string): Promise<boolean> {
  const { data, error } = await serviceSupabase()
    .from("admin_members")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`admin lookup failed: ${error.message}`);
  return Boolean(data);
}

/** The signed-in admin, or null for everyone else (signed out or not an admin). */
export async function getCurrentAdmin(): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  return (await isAdminUser(user.id)) ? user : null;
}

export interface AdminUserRow {
  id: string;
  email: string;
  createdAt: string;
  lastSignInAt: string | null;
  codeCount: number;
}

export async function listUsersForAdmin(input: { search?: string; limit?: number; offset?: number }) {
  const { data, error } = await serviceSupabase().rpc("admin_list_users", {
    p_search: input.search?.trim() || null,
    p_limit: input.limit ?? 50,
    p_offset: input.offset ?? 0,
  });
  if (error) throw new Error(`admin list users failed: ${error.message}`);
  const rows = (data ?? []) as {
    id: string;
    email: string;
    created_at: string;
    last_sign_in_at: string | null;
    code_count: number;
    total: number;
  }[];
  return {
    total: rows[0]?.total ? Number(rows[0].total) : 0,
    users: rows.map<AdminUserRow>((r) => ({
      id: r.id,
      email: r.email,
      createdAt: r.created_at,
      lastSignInAt: r.last_sign_in_at,
      codeCount: Number(r.code_count),
    })),
  };
}

/** Emails for a set of user ids (code owners in the admin panel, owner notices). */
export async function getUserEmails(ids: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(ids)].filter(Boolean);
  if (unique.length === 0) return new Map();
  const { data, error } = await serviceSupabase().rpc("admin_user_emails", { p_ids: unique });
  if (error) throw new Error(`user emails failed: ${error.message}`);
  return new Map(((data ?? []) as { id: string; email: string }[]).map((r) => [r.id, r.email]));
}
