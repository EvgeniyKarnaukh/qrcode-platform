"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { acceptInvite, switchAccount } from "@/modules/workspaces/server";
import { getHref } from "@/modules/i18n/server";

/** Joins the team, opens that account in the dashboard. */
export async function acceptInviteAction(token: string): Promise<void> {
  const to = await getHref();
  const user = await getCurrentUser();
  if (!user) redirect(to(`/login?next=${encodeURIComponent(`/invite/${token}`)}`));
  const result = await acceptInvite(user, token);
  if (!result.ok) redirect(to(`/invite/${token}?error=${result.error}`));
  await switchAccount(user.id, user.email, result.accountId);
  redirect(to("/dashboard?joined=1"));
}
