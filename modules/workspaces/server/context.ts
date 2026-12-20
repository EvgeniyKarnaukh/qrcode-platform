import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { serviceSupabase } from "@/modules/core/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { getUserEmails } from "@/modules/auth/server";
import { isMemberRole, permissionsFor, type Permission, type Role } from "../domain/roles.ts";

/** Which account the signed-in person works in. Only a hint: it is checked on every request. */
export const ACCOUNT_COOKIE = "ltqr_account";

export interface AccountContext {
  /** The signed-in person. */
  userId: string;
  email: string;
  /** The account they act in: owns the codes, credits and subscription. */
  accountId: string;
  role: Role;
  permissions: ReadonlySet<Permission>;
  isOwner: boolean;
}

export type WorkspaceError =
  | "signedOut"
  | "notAllowed"
  | "noTeamPlan"
  | "noClientPlan"
  | "seatsFull"
  | "clientsFull"
  | "badEmail"
  | "badName"
  | "badRole"
  | "selfInvite"
  | "alreadyMember"
  | "notFound"
  | "codeNotTransferable"
  | "failed";

export type WorkspaceResult<T = object> = ({ ok: true } & T) | { ok: false; error: WorkspaceError };

export const fail = (error: WorkspaceError) => ({ ok: false as const, error });

export const ownerContext = (userId: string, email: string): AccountContext => ({
  userId,
  email,
  accountId: userId,
  role: "owner",
  permissions: permissionsFor("owner"),
  isOwner: true,
});

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID_PATTERN.test(value);

/**
 * The member's role in someone else's account, or null. A team only works while the
 * account's plan includes "team", and only for the first members who joined, up to the
 * plan's seats (owner included): after a downgrade the latest joiners lose access until
 * a seat frees up. The owner keeps everything, and every code keeps working.
 */
const membershipRole = cache(async (userId: string, accountId: string): Promise<Role | null> => {
  if (userId === accountId) return "owner";
  if (!isUuid(accountId)) return null;
  const entitlements = await getEntitlements(accountId);
  if (!can(entitlements, "team")) return null;
  const memberSeats = Math.max(0, entitlements.limits.teamSeats - 1);
  if (memberSeats === 0) return null;
  const { data, error } = await serviceSupabase()
    .from("team_members")
    .select("user_id, role")
    .eq("account_id", accountId)
    .not("accepted_at", "is", null)
    .order("accepted_at", { ascending: true })
    .order("id", { ascending: true })
    .limit(memberSeats)
    .returns<{ user_id: string; role: string }[]>();
  if (error) throw new Error(`read membership failed: ${error.message}`);
  const row = (data ?? []).find((r) => r.user_id === userId);
  return row && isMemberRole(row.role) ? row.role : null;
});

/** Context for acting in a given account, or null when the person has no role there now. */
export async function contextFor(userId: string, email: string, accountId: string): Promise<AccountContext | null> {
  const role = await membershipRole(userId, accountId);
  if (!role) return null;
  return { userId, email, accountId, role, permissions: permissionsFor(role), isOwner: role === "owner" };
}

/**
 * The account the signed-in person works in now: the one chosen with switchAccount if they
 * still have a role there, else their own.
 */
export const getAccountContext = cache(async (userId: string, email: string): Promise<AccountContext> => {
  const store = await cookies();
  const chosen = store.get(ACCOUNT_COOKIE)?.value;
  if (chosen && chosen !== userId && isUuid(chosen)) {
    const context = await contextFor(userId, email, chosen);
    if (context) return context;
  }
  return ownerContext(userId, email);
});

export const hasPermission = (context: AccountContext, permission: Permission) => context.permissions.has(permission);

export interface AccountChoice {
  accountId: string;
  /** Email of the account owner, to tell accounts apart. */
  ownerEmail: string;
  role: Role;
}

/** Accounts this person can work in: their own first, then teams they joined. */
export async function listAccountsForUser(userId: string, email: string): Promise<AccountChoice[]> {
  const { data, error } = await serviceSupabase()
    .from("team_members")
    .select("account_id, role")
    .eq("user_id", userId)
    .not("accepted_at", "is", null)
    .returns<{ account_id: string; role: string }[]>();
  if (error) throw new Error(`list memberships failed: ${error.message}`);
  const rows = data ?? [];
  const emails = await getUserEmails(rows.map((r) => r.account_id));
  const teams: AccountChoice[] = [];
  for (const row of rows) {
    const role = await membershipRole(userId, row.account_id);
    if (role) teams.push({ accountId: row.account_id, ownerEmail: emails.get(row.account_id) ?? "", role });
  }
  return [{ accountId: userId, ownerEmail: email, role: "owner" }, ...teams];
}

/** Chooses the account to work in. Refuses accounts the person has no role in. */
export async function switchAccount(userId: string, email: string, accountId: string): Promise<boolean> {
  const store = await cookies();
  if (accountId === userId) {
    store.delete(ACCOUNT_COOKIE);
    return true;
  }
  if (!(await contextFor(userId, email, accountId))) return false;
  store.set(ACCOUNT_COOKIE, accountId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return true;
}
