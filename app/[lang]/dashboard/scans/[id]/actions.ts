"use server";

import { revalidatePath } from "next/cache";
import { setDigestEnabled } from "@/modules/analytics/server";
import { getCurrentUser } from "@/modules/auth/server";
import { updateOwnedCode } from "@/modules/codes/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";

/** Owner's switch for scan counting. The code keeps redirecting either way (ADR 0008). */
export async function setCounting(codeId: string, enabled: boolean): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.edit")) return false;
  try {
    if (!await updateOwnedCode(account.accountId, codeId, { analytics_enabled: enabled })) return false;
    revalidatePath("/[lang]/dashboard/scans/[id]", "page");
    revalidatePath("/[lang]/dashboard", "page");
    revalidatePath("/[lang]/dashboard/codes/[id]", "page");
    return true;
  } catch (error) {
    console.error("[scans] counting setting failed", error);
    return false;
  }
}

export async function setWeeklyDigest(enabled: boolean): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  try {
    if (!await setDigestEnabled(user.id, enabled)) return false;
    revalidatePath("/[lang]/dashboard/scans/[id]", "page");
    revalidatePath("/[lang]/dashboard/codes/[id]", "page");
    return true;
  } catch (error) {
    console.error("[scans] digest setting failed", error);
    return false;
  }
}
