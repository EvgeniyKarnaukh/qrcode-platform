"use server";

import { revalidatePath } from "next/cache";
import { setDigestEnabled } from "@/modules/analytics/server";
import { getCurrentUser } from "@/modules/auth/server";
import { updateOwnedCode } from "@/modules/codes/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";

/** Owner's switch for scan counting. The code keeps redirecting either way (ADR 0008). */
export async function setCounting(codeId: string, enabled: boolean): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.edit")) return;
  await updateOwnedCode(account.accountId, codeId, { analytics_enabled: enabled });
  revalidatePath("/[lang]/dashboard/scans/[id]", "page");
  revalidatePath("/[lang]/dashboard", "page");
}

export async function setWeeklyDigest(enabled: boolean): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await setDigestEnabled(user.id, enabled);
  revalidatePath("/[lang]/dashboard/scans/[id]", "page");
}
