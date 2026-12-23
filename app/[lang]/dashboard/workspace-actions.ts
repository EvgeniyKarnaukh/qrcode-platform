"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import {
  assignCodeToClient,
  cancelTransfer,
  changeMemberRole,
  createClient,
  getAccountContext,
  inviteMember,
  removeMember,
  setClientArchived,
  startTransfer,
  switchAccount,
  updateClient,
  type WorkspaceResult,
} from "@/modules/workspaces/server";
import messages from "@/messages/workspaces";
import { actionLocale } from "@/app/_lib/action-locale";

/**
 * Server actions for the team, clients and transfer UI (C-10). Every rule (role, plan,
 * seats, ownership) is checked in modules/workspaces; the UI only hides what a role cannot do.
 * Each returns `{ error }` with a ready message in the page language, or `{ ok: true }`.
 */
export type WorkspaceActionState = { ok?: boolean; error?: string };

const errors = async () => (await messages.load(await actionLocale())).errors;

const done = async (result: WorkspaceResult): Promise<WorkspaceActionState> => {
  revalidatePath("/[lang]/dashboard", "layout");
  return result.ok ? { ok: true } : { error: (await errors())[result.error] };
};

async function account() {
  const user = await getCurrentUser();
  return user ? getAccountContext(user.id, user.email) : null;
}

const signedOut = async (): Promise<WorkspaceActionState> => ({ error: (await errors()).signedOut });

export async function switchAccountAction(accountId: string): Promise<WorkspaceActionState> {
  const user = await getCurrentUser();
  if (!user) return signedOut();
  const ok = await switchAccount(user.id, user.email, accountId);
  revalidatePath("/[lang]/dashboard", "layout");
  return ok ? { ok: true } : { error: (await errors()).notAllowed };
}

export async function inviteMemberAction(_prev: WorkspaceActionState, form: FormData): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await inviteMember(context, { email: form.get("email"), role: form.get("role"), locale: await actionLocale() }));
}

export async function changeMemberRoleAction(memberId: string, role: string): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await changeMemberRole(context, memberId, role));
}

export async function removeMemberAction(memberId: string): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  const result = await removeMember(context, memberId);
  // Someone who left the team goes back to their own account.
  if (result.ok && !context.isOwner && !context.permissions.has("members.manage")) {
    await switchAccount(context.userId, context.email, context.userId);
  }
  return done(result);
}

export async function createClientAction(_prev: WorkspaceActionState, form: FormData): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await createClient(context, { name: form.get("name"), contactEmail: form.get("contactEmail") }));
}

export async function updateClientAction(clientId: string, _prev: WorkspaceActionState, form: FormData): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await updateClient(context, clientId, { name: form.get("name"), contactEmail: form.get("contactEmail") }));
}

export async function setClientArchivedAction(clientId: string, archived: boolean): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await setClientArchived(context, clientId, archived));
}

export async function assignCodeToClientAction(codeId: string, clientId: string | null): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await assignCodeToClient(context, codeId, clientId || null));
}

export async function startTransferAction(codeId: string, _prev: WorkspaceActionState, form: FormData): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await startTransfer(context, { codeId, toEmail: form.get("email"), locale: await actionLocale() }));
}

export async function cancelTransferAction(transferId: string): Promise<WorkspaceActionState> {
  const context = await account();
  if (!context) return signedOut();
  return done(await cancelTransfer(context, transferId));
}
