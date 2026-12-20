"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import { updateOwnedCode } from "@/modules/codes/server";
import { screenDestination } from "@/modules/safety/server";
import safetyMessages from "@/messages/safety";
import { destinationMessage } from "@/app/_lib/messages";
import { styleFromForm } from "@/app/_lib/style-form";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";

/** The account the signed-in person edits codes in, if their role allows editing (ADR 0010). */
async function editingAccount(): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const account = await getAccountContext(user.id, user.email);
  return hasPermission(account, "codes.edit") ? account.accountId : null;
}

export interface EditState {
  error?: string;
  saved?: boolean;
}

export async function saveCode(codeId: string, _prev: EditState, form: FormData): Promise<EditState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  const accountId = await editingAccount();
  if (!accountId) return { error: "Your role in this account does not allow changes." };

  const rawDestination = String(form.get("destination") ?? "");
  const issue = getDestinationIssue(rawDestination);
  if (issue) return { error: destinationMessage(issue) };

  const destination = normalizeHttpUrl(rawDestination);
  const screen = await screenDestination(destination, "edit", codeId);
  if (!screen.allowed) return { error: safetyMessages.en.unsafeLink };

  const updated = await updateOwnedCode(accountId, codeId, {
    destination,
    name: normalizeName(String(form.get("name") ?? "")),
  });
  if (!updated) return { error: "This code cannot be changed. Contact support if this is unexpected." };
  revalidatePath("/[lang]/dashboard", "page");
  return { saved: true };
}

/** Archive only hides the code here; it keeps redirecting (ADR 0003). */
export async function setArchived(codeId: string, archived: boolean): Promise<void> {
  const accountId = await editingAccount();
  if (!accountId) return;
  await updateOwnedCode(accountId, codeId, { status: archived ? "archived" : "active" });
  revalidatePath("/[lang]/dashboard", "page");
}

export type DesignState = { saved?: boolean; error?: "signed-out" | "not-saved" };

/** Saves the picture design only. The link inside the code never changes (ADR 0004). */
export async function saveDesign(codeId: string, _prev: DesignState, form: FormData): Promise<DesignState> {
  const accountId = await editingAccount();
  if (!accountId) return { error: (await getCurrentUser()) ? "not-saved" : "signed-out" };
  const updated = await updateOwnedCode(accountId, codeId, { style: styleFromForm(form.get("style")) });
  if (!updated) return { error: "not-saved" };
  revalidatePath("/[lang]/dashboard", "page");
  return { saved: true };
}
