/** workspaces (server only): who acts in which account, team invites, clients, code transfers. */
export type { AccountChoice, AccountContext, WorkspaceError, WorkspaceResult } from "./server/context.ts";
export {
  ACCOUNT_COOKIE,
  contextFor,
  getAccountContext,
  hasPermission,
  listAccountsForUser,
  ownerContext,
  switchAccount,
} from "./server/context.ts";
export type { AcceptInviteResult, InviteView, TeamMember, TeamView } from "./server/members.ts";
export { acceptInvite, changeMemberRole, getInvite, getTeam, inviteMember, removeMember } from "./server/members.ts";
export type { Client } from "./server/clients.ts";
export { assignCodeToClient, createClient, getClient, listClients, setClientArchived, updateClient } from "./server/clients.ts";
export type { AcceptTransferResult, OpenTransfer, TransferOfferView } from "./server/transfers.ts";
export { acceptTransfer, cancelTransfer, getTransferOffer, listOpenTransfers, startTransfer } from "./server/transfers.ts";
