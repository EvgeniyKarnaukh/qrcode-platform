/**
 * Teams and client workspaces for Business and Agency accounts (ADR 0010).
 *
 * An *account* is the person who pays: their user id owns the codes, credits and
 * subscription. Team members act inside that account with a role. Nothing here decides
 * whether a code redirects: losing a seat, a role or the subscription only takes tools
 * away, never a code (ADR 0003).
 */
export const MEMBER_ROLES = ["admin", "editor", "viewer"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];
/** The owner is not a stored member: it is the account itself. */
export type Role = "owner" | MemberRole;

export const PERMISSIONS = [
  "codes.read", // see codes, scans and reports
  "codes.edit", // change link, name, design, archive, client of a code
  "codes.create", // make codes from the account's credits
  "clients.manage", // add, rename, archive clients
  "members.manage", // invite, change role, remove team members
  "codes.transfer", // give a code to another account for good
  "billing.manage", // subscription, receipts, buying
  "api.manage", // API keys and webhooks (ADR 0011)
  "requests.manage",
  "connections.manage",
  "domains.manage", // own domains for short links (ADR 0015)
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: PERMISSIONS,
  admin: ["codes.read", "codes.edit", "codes.create", "clients.manage", "members.manage", "api.manage", "domains.manage", "requests.manage", "connections.manage"],
  editor: ["codes.read", "codes.edit", "codes.create", "requests.manage"],
  viewer: ["codes.read"],
};

export const isMemberRole = (value: unknown): value is MemberRole =>
  typeof value === "string" && (MEMBER_ROLES as readonly string[]).includes(value);

export const permissionsFor = (role: Role): ReadonlySet<Permission> => new Set(ROLE_PERMISSIONS[role]);

export const roleCan = (role: Role, permission: Permission) => ROLE_PERMISSIONS[role].includes(permission);

/**
 * Who may give which role. Owners give any member role; admins manage editors and viewers
 * and other admins, but nobody can touch the owner (who is not a member row).
 */
export function mayAssignRole(actor: Role, role: MemberRole): boolean {
  if (actor === "owner") return true;
  if (actor === "admin") return isMemberRole(role);
  return false;
}

/** Invites are valid for 7 days; a code transfer offer for 14. */
export const INVITE_TTL_DAYS = 7;
export const TRANSFER_TTL_DAYS = 14;

export const expiresAt = (from: Date, days: number) => new Date(from.getTime() + days * 86_400_000);

export const isExpired = (expires: string | Date | null | undefined, now: Date) =>
  !expires || new Date(expires).getTime() <= now.getTime();

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export const CLIENT_NAME_MAX = 80;

export function normalizeClientName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim();
  return name.length >= 1 && name.length <= CLIENT_NAME_MAX ? name : null;
}

/**
 * Seats in use: the owner, every member who joined and every invite still open.
 * Open invites count so an admin cannot send more invites than the plan allows.
 */
export function seatsUsed(members: readonly { acceptedAt: string | null; inviteExpiresAt: string | null }[], now: Date): number {
  return 1 + members.filter((m) => m.acceptedAt !== null || !isExpired(m.inviteExpiresAt, now)).length;
}

/** Tokens in links are 32 random bytes, base64url. Only their SHA-256 is stored. */
export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
export const isTokenShaped = (value: unknown): value is string => typeof value === "string" && TOKEN_PATTERN.test(value);
