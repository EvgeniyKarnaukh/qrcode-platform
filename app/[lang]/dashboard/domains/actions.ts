"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import { getOwnedCodes, updateOwnedCode } from "@/modules/codes/server";
import type { DomainError } from "@/modules/domains";
import { addDomain, checkDomain, mayUseHost, removeDomain, setDomainForAll } from "@/modules/domains/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";

/** Own domains (ADR 0015). Every action resolves the account and role again. */
export type DomainState = { error?: DomainError; done?: boolean; changed?: number };

async function currentAccount() {
  const user = await getCurrentUser();
  return user ? getAccountContext(user.id, user.email) : null;
}

function refresh() {
  revalidatePath("/[lang]/dashboard/domains", "page");
  revalidatePath("/[lang]/dashboard", "page");
  revalidatePath("/[lang]/dashboard/codes/[id]", "page");
}

export async function addDomainAction(_prev: DomainState, form: FormData): Promise<DomainState> {
  const account = await currentAccount();
  if (!account) return { error: "signedOut" };
  const result = await addDomain(account, form.get("hostname"));
  if (!result.ok) return { error: result.error };
  refresh();
  return { done: true };
}

export async function checkDomainAction(id: string): Promise<DomainState> {
  const account = await currentAccount();
  if (!account) return { error: "signedOut" };
  const result = await checkDomain(account, id);
  refresh();
  return result.ok ? { done: true } : { error: result.error };
}

/** `id` null: all codes go back to ltqr.net. */
export async function setForAllAction(id: string | null): Promise<DomainState> {
  const account = await currentAccount();
  if (!account) return { error: "signedOut" };
  const result = await setDomainForAll(account, id);
  refresh();
  return result.ok ? { done: true, changed: result.changed } : { error: result.error };
}

export async function removeDomainAction(id: string): Promise<DomainState> {
  const account = await currentAccount();
  if (!account) return { error: "signedOut" };
  const result = await removeDomain(account, id);
  refresh();
  return result.ok ? { done: true } : { error: result.error };
}

/** The address in one code's picture. An empty value is ltqr.net. */
export async function setCodeAddress(codeId: string, _prev: DomainState, form: FormData): Promise<DomainState> {
  const account = await currentAccount();
  if (!account) return { error: "signedOut" };
  if (!hasPermission(account, "codes.edit")) return { error: "notAllowed" };
  const host = String(form.get("linkHost") ?? "") || null;
  const [code] = await getOwnedCodes(account.accountId, [codeId]);
  if (!code) return { error: "failed" };
  if (code.linkHost === host) return { done: true };
  if (!(await mayUseHost(account.accountId, host))) return { error: "notActive" };
  const updated = await updateOwnedCode(account.accountId, codeId, { link_host: host });
  if (!updated) return { error: "failed" };
  revalidatePath("/[lang]/dashboard", "page");
  revalidatePath("/[lang]/dashboard/codes/[id]", "page");
  return { done: true };
}
