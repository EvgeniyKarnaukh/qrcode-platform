"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { acceptInvite, switchAccount } from "@/modules/workspaces/server";
import { DEFAULT_LOCALE, href, isLocale } from "@/modules/i18n";

/** Joins the team, opens that account in the dashboard. */
// Server Actions cannot read the [lang] root param (next/root-params), so the page binds its locale.
export async function acceptInviteAction(token: string, lang: string): Promise<void> {
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const to = (path: string) => href(locale, path);
  const user = await getCurrentUser();
  if (!user) redirect(to(`/login?next=${encodeURIComponent(`/invite/${token}`)}`));
  const result = await acceptInvite(user, token);
  if (!result.ok) redirect(to(`/invite/${token}?error=${result.error}`));
  await switchAccount(user.id, user.email, result.accountId);
  redirect(to("/dashboard?joined=1"));
}
