import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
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
    <div className="flex min-h-dvh flex-col">
      <AccountHeader active="team" />
      <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
        <Suspense fallback={<><TeamHeading text={t.team} /><p className="mt-1.5 text-muted">{t.loading}</p></>}>
          <TeamContent />
        </Suspense>
      </main>
      <Landscape />
    </div>
    <SiteFooter languages />
  </div>;
}

/** As tall as the line with the Invite button, so the heading does not jump when the team arrives. */
function TeamHeading({ text }: { text: string }) {
  return <div className="flex min-h-12 items-center"><h1 className={accountHeading} tabIndex={-1} data-account-fallback>{text}</h1></div>;
}

async function TeamContent() {
  const [user, t, w, locale, to, chrome] = await Promise.all([
    getCurrentUser(), getMessages(teamCopy), getMessages(workspacesCopy), getLocale(), getHref(), getMessages(chromeCopy),
  ]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/team"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await getTeam(account);
  if (!result.ok) return <><TeamHeading text={t.team} /><p className="mt-1.5 text-alert" role="alert">{w.errors[result.error]}</p></>;
  const { team } = result;
  if (!team.teamIncluded) return <>
    <TeamHeading text={t.team} />
    <p data-testid="team-plan-note" className="mt-6 text-muted">{t.teamNote} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>
  </>;
  return <TeamBoard key={account.accountId} team={team} currentEmail={user.email} isOwner={account.isOwner}
    manage={hasPermission(account, "members.manage")} t={t} roles={w.roles} closeText={chrome.close} failedText={w.errors.failed}
    seats={format(t.seats, { used: formatNumber(locale, team.seatsUsed), limit: formatNumber(locale, team.seatsLimit) })} />;
}
