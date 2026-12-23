import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { can, hasRoomFor } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { getUserEmails } from "@/modules/auth/server";
import type { Locale } from "@/modules/i18n";
import {
  expiresAt,
  INVITE_TTL_DAYS,
  isExpired,
  isMemberRole,
  isTokenShaped,
  mayAssignRole,
  normalizeEmail,
  seatsUsed,
  type MemberRole,
} from "../domain/roles.ts";
import { fail, hasPermission, isUuid, type AccountContext, type WorkspaceResult } from "./context.ts";
import { sendInviteEmail } from "./emails.ts";
import { hashToken, newToken } from "./tokens.ts";

interface MemberRow {
  id: string;
  account_id: string;
  user_id: string | null;
  email: string;
  role: MemberRole;
  invite_expires_at: string | null;
  accepted_at: string | null;
  created_at: string;
}
const MEMBER_COLUMNS = "id, account_id, user_id, email, role, invite_expires_at, accepted_at, created_at";

export interface TeamMember {
  id: string;
  email: string;
  role: MemberRole;
  state: "joined" | "invited" | "expired";
  acceptedAt: string | null;
  inviteExpiresAt: string | null;
}

function toMember(row: MemberRow, now: Date): TeamMember {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    state: row.accepted_at ? "joined" : isExpired(row.invite_expires_at, now) ? "expired" : "invited",
    acceptedAt: row.accepted_at,
    inviteExpiresAt: row.invite_expires_at,
  };
}

async function memberRows(accountId: string): Promise<MemberRow[]> {
  const { data, error } = await serviceSupabase()
    .from("team_members")
    .select(MEMBER_COLUMNS)
    .eq("account_id", accountId)
    .order("created_at", { ascending: true })
    .returns<MemberRow[]>();
  if (error) throw new Error(`list team failed: ${error.message}`);
  return data ?? [];
}

export interface TeamView {
  ownerEmail: string;
  members: TeamMember[];
  seatsUsed: number;
  seatsLimit: number;
  teamIncluded: boolean;
}

/** The team page: everyone on the account and how many seats are left. */
export async function getTeam(context: AccountContext): Promise<WorkspaceResult<{ team: TeamView }>> {
  if (!hasPermission(context, "codes.read")) return fail("notAllowed");
  const now = new Date();
  const [rows, entitlements, emails] = await Promise.all([
    memberRows(context.accountId),
    getEntitlements(context.accountId),
    getUserEmails([context.accountId]),
  ]);
  return {
    ok: true,
    team: {
      ownerEmail: emails.get(context.accountId) ?? "",
      members: rows.map((r) => toMember(r, now)),
      seatsUsed: seatsUsed(rows.map((r) => ({ acceptedAt: r.accepted_at, inviteExpiresAt: r.invite_expires_at })), now),
      seatsLimit: entitlements.limits.teamSeats,
      teamIncluded: can(entitlements, "team"),
    },
  };
}

/**
 * Invites someone by email. Sending again to an open or expired invite renews its link.
 * Open invites take a seat, so the plan's seat limit holds before anyone accepts.
 */
export async function inviteMember(
  context: AccountContext,
  /** `locale`: language of the email, the page the invite is sent from. */
  input: { email: unknown; role: unknown; locale: Locale },
): Promise<WorkspaceResult<{ member: TeamMember }>> {
  if (!hasPermission(context, "members.manage")) return fail("notAllowed");
  const email = normalizeEmail(input.email);
  if (!email) return fail("badEmail");
  if (!isMemberRole(input.role)) return fail("badRole");
  const role = input.role;
  if (!mayAssignRole(context.role, role)) return fail("notAllowed");

  const entitlements = await getEntitlements(context.accountId);
  if (!can(entitlements, "team")) return fail("noTeamPlan");

  const owner = (await getUserEmails([context.accountId])).get(context.accountId);
  if (owner && owner.toLowerCase() === email) return fail("selfInvite");

  const now = new Date();
  const rows = await memberRows(context.accountId);
  const existing = rows.find((r) => r.email === email);
  if (existing?.accepted_at) return fail("alreadyMember");
  /** A free seat for this person, whatever the row about them says. */
  const hasSeat = (all: MemberRow[]) => {
    const others = all.filter((r) => r.email !== email);
    const used = seatsUsed(others.map((r) => ({ acceptedAt: r.accepted_at, inviteExpiresAt: r.invite_expires_at })), now);
    return hasRoomFor(entitlements, "teamSeats", used);
  };
  if (!hasSeat(rows)) return fail("seatsFull");

  const { token, hash } = newToken();
  const values = {
    account_id: context.accountId,
    email,
    role,
    invite_token_hash: hash,
    invite_expires_at: expiresAt(now, INVITE_TTL_DAYS).toISOString(),
    invited_by: context.userId,
  };
  const db = serviceSupabase();
  const query = existing
    ? db.from("team_members").update(values).eq("id", existing.id).is("accepted_at", null)
    : db.from("team_members").insert(values);
  const { data, error } = await query.select(MEMBER_COLUMNS).maybeSingle<MemberRow>();
  if (error?.code === "23505") return fail("alreadyMember");
  if (error || !data) {
    console.error("[workspaces] invite failed", error?.message);
    return fail("failed");
  }
  // Two invites at once can both see the last free seat. Whoever counts last sees both, so the limit
  // holds. The link was not sent yet: a new invite goes away, a renewed one is expired again.
  if (!hasSeat(await memberRows(context.accountId))) {
    const own = existing
      ? db.from("team_members").update({ invite_expires_at: existing.invite_expires_at })
      : db.from("team_members").delete();
    const undo = await own.eq("id", data.id).eq("invite_token_hash", hash);
    return fail(undo.error ? "failed" : "seatsFull");
  }

  try {
    await sendInviteEmail({ locale: input.locale, to: email, inviter: owner ?? context.email, role, token });
  } catch (sendError) {
    // The invite exists; sending again renews the link. Tell ops, not the user's flow.
    console.error("[workspaces] invite email failed", sendError);
  }
  return { ok: true, member: toMember(data, now) };
}

export async function changeMemberRole(
  context: AccountContext,
  memberId: string,
  role: unknown,
): Promise<WorkspaceResult> {
  if (!hasPermission(context, "members.manage")) return fail("notAllowed");
  if (!isUuid(memberId)) return fail("notFound");
  if (!isMemberRole(role)) return fail("badRole");
  if (!mayAssignRole(context.role, role)) return fail("notAllowed");
  const { data, error } = await serviceSupabase()
    .from("team_members")
    .update({ role })
    .eq("id", memberId)
    .eq("account_id", context.accountId)
    .select("id")
    .maybeSingle();
  if (error) return fail("failed");
  return data ? { ok: true } : fail("notFound");
}

/**
 * Removes a member or withdraws an invite. A member may also leave on their own.
 * The member's past work stays: codes belong to the account, not to who made them.
 */
export async function removeMember(context: AccountContext, memberId: string): Promise<WorkspaceResult> {
  if (!isUuid(memberId)) return fail("notFound");
  const db = serviceSupabase();
  const { data: row, error: readError } = await db
    .from("team_members")
    .select("id, user_id")
    .eq("id", memberId)
    .eq("account_id", context.accountId)
    .maybeSingle<{ id: string; user_id: string | null }>();
  if (readError) return fail("failed");
  if (!row) return fail("notFound");
  const leaving = row.user_id === context.userId;
  if (!leaving && !hasPermission(context, "members.manage")) return fail("notAllowed");
  const { error } = await db.from("team_members").delete().eq("id", memberId).eq("account_id", context.accountId);
  return error ? fail("failed") : { ok: true };
}

export type InviteView =
  | { state: "invalid" }
  | { state: "open"; email: string; role: MemberRole; inviterEmail: string; accountId: string };

async function openInviteByToken(token: unknown): Promise<MemberRow | null> {
  if (!isTokenShaped(token)) return null;
  const { data } = await serviceSupabase()
    .from("team_members")
    .select(MEMBER_COLUMNS)
    .eq("invite_token_hash", hashToken(token))
    .is("accepted_at", null)
    .maybeSingle<MemberRow>();
  if (!data || isExpired(data.invite_expires_at, new Date())) return null;
  return data;
}

/** What the invite page shows. Expired, used or unknown links all read as "invalid". */
export async function getInvite(token: unknown): Promise<InviteView> {
  const row = await openInviteByToken(token);
  if (!row) return { state: "invalid" };
  const emails = await getUserEmails([row.account_id]);
  return { state: "open", email: row.email, role: row.role, inviterEmail: emails.get(row.account_id) ?? "", accountId: row.account_id };
}

export type AcceptInviteResult =
  | { ok: true; accountId: string }
  | { ok: false; error: "invalid" | "wrongEmail" | "seatsFull" | "failed"; email?: string };

/**
 * Joins the team. Only the person signed in with the invited email can accept, so a
 * forwarded link is useless to anyone else. The link works once.
 */
export async function acceptInvite(
  user: { id: string; email: string; emailConfirmed?: boolean },
  token: unknown,
): Promise<AcceptInviteResult> {
  const row = await openInviteByToken(token);
  if (!row) return { ok: false, error: "invalid" };
  // An address nobody proved they own (sign-up without confirmation) never matches.
  if (!user.emailConfirmed || row.email !== normalizeEmail(user.email)) return { ok: false, error: "wrongEmail", email: row.email };
  if (row.account_id === user.id) return { ok: false, error: "invalid" };
  // Seats may have shrunk since the invite (downgrade); joining needs a free one now.
  const entitlements = await getEntitlements(row.account_id);
  if (!can(entitlements, "team")) return { ok: false, error: "invalid" };
  const seatFor = async (): Promise<"free" | "seatsFull" | "failed"> => {
    const { count: others, error: countError } = await serviceSupabase()
      .from("team_members")
      .select("id", { count: "exact", head: true })
      .eq("account_id", row.account_id)
      .neq("id", row.id)
      .not("accepted_at", "is", null);
    if (countError) return "failed";
    return hasRoomFor(entitlements, "teamSeats", 1 + (others ?? 0)) ? "free" : "seatsFull";
  };
  const before = await seatFor();
  if (before !== "free") return { ok: false, error: before };
  const { data, error } = await serviceSupabase()
    .from("team_members")
    .update({ user_id: user.id, accepted_at: new Date().toISOString(), invite_token_hash: null })
    .eq("id", row.id)
    .is("accepted_at", null)
    .select("account_id")
    .maybeSingle<{ account_id: string }>();
  if (error || !data) {
    if (error) console.error("[workspaces] accept invite failed", error.message);
    return { ok: false, error: error ? "failed" : "invalid" };
  }
  // Two people joining at once can both see the last free seat. Whoever counts last sees both, so the
  // limit holds. The invite is open again, and its link still works.
  const after = await seatFor();
  if (after !== "free") {
    const undo = await serviceSupabase()
      .from("team_members")
      .update({ user_id: null, accepted_at: null, invite_token_hash: hashToken(String(token)) })
      .eq("id", row.id)
      .eq("user_id", user.id);
    return { ok: false, error: undo.error ? "failed" : after };
  }
  return { ok: true, accountId: data.account_id };
}
