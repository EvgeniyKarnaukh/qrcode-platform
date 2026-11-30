"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import { updateOwnedCode } from "@/modules/codes/server";
import { screenDestination } from "@/modules/safety/server";
import safetyMessages from "@/messages/safety";
import { destinationMessage } from "@/app/_lib/messages";

export interface EditState {
  error?: string;
  saved?: boolean;
}

export async function saveCode(codeId: string, _prev: EditState, form: FormData): Promise<EditState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };

  const rawDestination = String(form.get("destination") ?? "");
  const issue = getDestinationIssue(rawDestination);
  if (issue) return { error: destinationMessage(issue) };

  const destination = normalizeHttpUrl(rawDestination);
  const screen = await screenDestination(destination, "edit", codeId);
  if (!screen.allowed) return { error: safetyMessages.en.unsafeLink };

  const updated = await updateOwnedCode(user.id, codeId, {
    destination,
    name: normalizeName(String(form.get("name") ?? "")),
  });
  if (!updated) return { error: "This code cannot be changed. Contact support if this is unexpected." };
  revalidatePath("/[lang]/dashboard", "page");
  return { saved: true };
}

/** Archive only hides the code here; it keeps redirecting (ADR 0003). */
export async function setArchived(codeId: string, archived: boolean): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await updateOwnedCode(user.id, codeId, { status: archived ? "archived" : "active" });
  revalidatePath("/[lang]/dashboard", "page");
}
