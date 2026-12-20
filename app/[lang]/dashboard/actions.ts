"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import { getCodeById, updateOwnedCode } from "@/modules/codes/server";
import { dynamicContentFromForm } from "@/app/_lib/dynamic-content";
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

/** Short English texts for content problems (the edit form is English-only for now). */
const CONTENT_ERRORS: Record<string, string> = {
  empty: "Fill in what the code should show.",
  "too-long": "This is too long for one code. Shorten the text.",
  unsafe: "Google lists this website as unsafe, so we cannot put it on a code.",
  "ssid-empty": "Enter the network name.",
  "password-empty": "Enter the Wi-Fi password.",
  "password-too-short": "A WPA password has at least 8 characters.",
  "contact-empty": "Fill in at least a name, company, phone or email.",
  "email-invalid": "Check the email address.",
  "phone-invalid": "Check the phone number, with the country code.",
  "text-empty": "Enter the text.",
  "email-empty": "Enter the email address.",
  "latitude-invalid": "Check the latitude.",
  "longitude-invalid": "Check the longitude.",
};

export interface EditState {
  error?: string;
  saved?: boolean;
}

export async function saveCode(codeId: string, _prev: EditState, form: FormData): Promise<EditState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  const accountId = await editingAccount();
  if (!accountId) return { error: "Your role in this account does not allow changes." };

  // A code keeps its kind: a link stays a link, a hosted-page code (vCard, Wi-Fi…) keeps its page.
  const existing = await getCodeById(codeId);
  if (!existing || existing.ownerId !== accountId) return { error: "This code cannot be changed. Contact support if this is unexpected." };
  const content = await dynamicContentFromForm(form, "edit", codeId);
  if (
    (existing.contentType === "url") !== (content.kind === "website") ||
    (content.kind !== "website" && content.ok && content.contentType !== existing.contentType)
  ) {
    return { error: "This code cannot be changed. Contact support if this is unexpected." };
  }
  if (content.kind !== "website") {
    if (!content.ok) return { error: CONTENT_ERRORS[content.issue] ?? "Check the fields and try again." };
    const saved = await updateOwnedCode(accountId, codeId, {
      destination: content.destination,
      name: normalizeName(String(form.get("name") ?? "")),
      content_type: content.contentType,
    });
    if (!saved) return { error: "This code cannot be changed. Contact support if this is unexpected." };
    revalidatePath("/[lang]/dashboard", "page");
    return { saved: true };
  }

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
