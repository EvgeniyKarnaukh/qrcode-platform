"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { acceptTransfer, switchAccount } from "@/modules/workspaces/server";
import { getHref } from "@/modules/i18n/server";

/** Takes the code into the signed-in person's own account and shows it there. */
export async function acceptTransferAction(token: string): Promise<void> {
  const to = await getHref();
  const user = await getCurrentUser();
  if (!user) redirect(to(`/login?next=${encodeURIComponent(`/transfer/${token}`)}`));
  const result = await acceptTransfer(user, token);
  if (!result.ok) redirect(to(`/transfer/${token}?error=${result.error}`));
  await switchAccount(user.id, user.email, user.id);
  redirect(to("/dashboard?received=1"));
}
