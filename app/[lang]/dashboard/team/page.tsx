import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { accountHeading } from "@/app/_components/chrome-classes";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, getTeam, hasPermission } from "@/modules/workspaces/server";
import { format, formatNumber } from "@/modules/i18n";
import { getLocale, getMessages, getHref } from "@/modules/i18n/server";
import teamCopy from "@/messages/dashboard-team";
import workspacesCopy from "@/messages/workspaces";
import chromeCopy from "@/messages/site-chrome";
import { TeamBoard } from "./team-board";

export function generateMetadata() { return seoMetadata("/dashboard/team"); }

export default async function TeamPage() {
  const t = await getMessages(teamCopy);
  return <div className="flex flex-col bg-white">
    <div className="min-h-dvh">
      <AccountHeader active="team" />
      <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
        <Suspense fallback={<><h1 className={accountHeading}>{t.team}</h1><p className="mt-1.5 text-muted">{t.loading}</p></>}>
          <TeamContent />
        </Suspense>
      </main>
    </div>
    <SiteFooter languages />
  </div>;
}

async function TeamContent() {
  const [user, t, w, locale, to, chrome] = await Promise.all([
    getCurrentUser(), getMessages(teamCopy), getMessages(workspacesCopy), getLocale(), getHref(), getMessages(chromeCopy),
  ]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/team"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await getTeam(account);
  if (!result.ok) return <><h1 className={accountHeading}>{t.team}</h1><p className="mt-1.5 text-alert" role="alert">{w.errors[result.error]}</p></>;
  const { team } = result;
  if (!team.teamIncluded) return <>
    <h1 className={accountHeading} tabIndex={-1} data-account-fallback>{t.team}</h1>
    <p data-testid="team-plan-note" className="mt-6 text-muted">{t.teamNote} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>
  </>;
  return <TeamBoard key={account.accountId} team={team} currentEmail={user.email} isOwner={account.isOwner}
    manage={hasPermission(account, "members.manage")} t={t} roles={w.roles} closeText={chrome.close} failedText={w.errors.failed}
    seats={format(t.seats, { used: formatNumber(locale, team.seatsUsed), limit: formatNumber(locale, team.seatsLimit) })} />;
}
