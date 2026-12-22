"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { acceptTransfer, switchAccount } from "@/modules/workspaces/server";
import { DEFAULT_LOCALE, href, isLocale } from "@/modules/i18n";

/** Takes the code into the signed-in person's own account and shows it there. */
// Server Actions cannot read the [lang] root param (next/root-params), so the page binds its locale.
export async function acceptTransferAction(token: string, lang: string): Promise<void> {
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const to = (path: string) => href(locale, path);
  const user = await getCurrentUser();
  if (!user) redirect(to(`/login?next=${encodeURIComponent(`/transfer/${token}`)}`));
  const result = await acceptTransfer(user, token);
  if (!result.ok) redirect(to(`/transfer/${token}?error=${result.error}`));
  await switchAccount(user.id, user.email, user.id);
  redirect(to("/dashboard?received=1"));
}
