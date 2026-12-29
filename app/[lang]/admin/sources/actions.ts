"use server";

import { INDEXABLE_PATHS } from "@/app/_lib/seo";
import { splitLocale } from "@/modules/i18n";
import { revalidatePath } from "next/cache";
import { createShareLink, archiveShareLink } from "@/modules/marketing/server";

export async function makeLink(form: FormData) {
  const path = form.get("path");
  if (typeof path !== "string" || !(INDEXABLE_PATHS as readonly string[]).includes(splitLocale(path).path)) return false;
  const ok = await createShareLink(form);
  if (ok) revalidatePath("/[lang]/admin/sources", "page");
  return ok;
}
export async function archiveLink(id: string) {
  await archiveShareLink(id);
  revalidatePath("/[lang]/admin/sources", "page");
}
