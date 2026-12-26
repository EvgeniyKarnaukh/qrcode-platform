"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import { isLabelId, labelName, type LabelKind } from "@/modules/codes";
import { changeCodeLabel, setCodeLabels } from "@/modules/codes/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";

export type OrganizationState = { result?: "saved" | "duplicate" | "failed" | "invalid" | "forbidden" };

async function editableOwner(): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const account = await getAccountContext(user.id, user.email);
  return hasPermission(account, "codes.edit") ? account.accountId : null;
}

export async function saveLabel(kind: LabelKind, id: string | null, _prev: OrganizationState, form: FormData): Promise<OrganizationState> {
  const owner = await editableOwner();
  if (!owner) return { result: "forbidden" };
  if ((kind !== "folder" && kind !== "tag") || (id !== null && !isLabelId(id))) return { result: "invalid" };
  const remove = form.get("intent") === "delete";
  const name = labelName(form.get("name"));
  if ((remove && !id) || (!remove && !name)) return { result: "invalid" };
  const result = await changeCodeLabel(owner, kind, remove && id ? { id, remove: true } : { id: id ?? undefined, name: name! });
  if (result === "saved") revalidatePath("/[lang]/dashboard", "page");
  if (result === "saved") revalidatePath("/[lang]/dashboard/codes/[id]", "page");
  return { result };
}

export async function saveOrganization(codeId: string, _prev: OrganizationState, form: FormData): Promise<OrganizationState> {
  const owner = await editableOwner();
  if (!owner) return { result: "forbidden" };
  const folder = form.get("folder");
  const tags = form.getAll("tags");
  if (!isLabelId(codeId) || (folder !== "" && !isLabelId(folder)) || !tags.every(isLabelId)) return { result: "invalid" };
  const saved = await setCodeLabels(owner, codeId, folder || null, [...new Set(tags)]);
  if (saved) revalidatePath("/[lang]/dashboard", "page");
  if (saved) revalidatePath("/[lang]/dashboard/codes/[id]", "page");
  return { result: saved ? "saved" : "failed" };
}
