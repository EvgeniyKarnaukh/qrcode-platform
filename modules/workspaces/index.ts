/**
 * workspaces: team members with roles, agency clients and code transfers (ADR 0010).
 * Pure rules here; storage and context in ./server.ts.
 */
export type { MemberRole, Permission, Role } from "./domain/roles.ts";
export {
  CLIENT_NAME_MAX,
  INVITE_TTL_DAYS,
  isMemberRole,
  MEMBER_ROLES,
  mayAssignRole,
  normalizeClientName,
  normalizeEmail,
  PERMISSIONS,
  permissionsFor,
  roleCan,
  seatsUsed,
  TRANSFER_TTL_DAYS,
} from "./domain/roles.ts";
