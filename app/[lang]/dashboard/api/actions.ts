"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import {
  createApiKey,
  createWebhook,
  deleteWebhook,
  enableWebhook,
  revokeApiKey,
  sendTestWebhook,
} from "@/modules/api/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { format } from "@/modules/i18n";
import messages from "@/messages/api";
import { actionLocale } from "@/app/_lib/action-locale";

const copy = async () => (await messages.load(await actionLocale())).dashboard;
export type SecretState = { secret?: string; error?: string };
export type SimpleState = { ok?: boolean; error?: string; message?: string };

async function account() {
  const user = await getCurrentUser();
  return user ? getAccountContext(user.id, user.email) : null;
}

const refresh = () => revalidatePath("/[lang]/dashboard/api", "page");

export async function createKeyAction(_prev: SecretState, form: FormData): Promise<SecretState> {
  const context = await account();
  if (!context) return { error: (await copy()).errors.signedOut };
  const result = await createApiKey(context, form.get("name"));
  refresh();
  return result.ok ? { secret: result.key } : { error: (await copy()).errors[result.error] };
}

export async function revokeKeyAction(keyId: string): Promise<SimpleState> {
  const context = await account();
  if (!context) return { error: (await copy()).errors.signedOut };
  const result = await revokeApiKey(context, keyId);
  refresh();
  return result.ok ? { ok: true } : { error: (await copy()).errors[result.error] };
}

export async function createWebhookAction(_prev: SecretState, form: FormData): Promise<SecretState> {
  const context = await account();
  if (!context) return { error: (await copy()).errors.signedOut };
  const result = await createWebhook(context, form.get("url"));
  refresh();
  return result.ok ? { secret: result.secret } : { error: (await copy()).errors[result.error] };
}

export async function deleteWebhookAction(id: string): Promise<SimpleState> {
  const context = await account();
  if (!context) return { error: (await copy()).errors.signedOut };
  const result = await deleteWebhook(context, id);
  refresh();
  return result.ok ? { ok: true } : { error: (await copy()).errors[result.error] };
}

export async function enableWebhookAction(id: string): Promise<SimpleState> {
  const context = await account();
  if (!context) return { error: (await copy()).errors.signedOut };
  const result = await enableWebhook(context, id);
  refresh();
  return result.ok ? { ok: true } : { error: (await copy()).errors[result.error] };
}

export async function testWebhookAction(id: string): Promise<SimpleState> {
  const context = await account();
  if (!context) return { error: (await copy()).errors.signedOut };
  const result = await sendTestWebhook(context, id);
  if (!result.ok) return { error: (await copy()).errors[result.error] };
  const t = await copy();
  return { ok: true, message: result.status ? format(t.testResult, { status: result.status }) : t.testNoAnswer };
}
