import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteHeader, SiteFooter } from "@/app/_components/site-chrome";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, getTeam, hasPermission } from "@/modules/workspaces/server";
import { format, formatNumber } from "@/modules/i18n";
import { getLocale, getMessages, getHref } from "@/modules/i18n/server";
import teamCopy from "@/messages/dashboard-team";
import workspacesCopy from "@/messages/workspaces";
import { InviteForm, MemberRow } from "./workspace-controls";

export function generateMetadata() { return seoMetadata("/dashboard/team"); }

export default async function TeamPage() {
  const [t, to] = await Promise.all([getMessages(teamCopy), getHref()]);
  return <div className="flex min-h-screen flex-col bg-ground">
    <SiteHeader><Link className={`${quietLinkClass} px-2`} href={to("/dashboard")}><Icon name="chevron-right" className="rotate-180" />{t.back}</Link></SiteHeader>
    <main className="mx-auto flex w-full max-w-[860px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold">{t.team}</h1>
      <Suspense fallback={<p className="text-muted">{t.loading}</p>}><TeamContent /></Suspense>
    </main>
    <SiteFooter />
  </div>;
}

async function TeamContent() {
  const [user, t, w, locale, to] = await Promise.all([getCurrentUser(), getMessages(teamCopy), getMessages(workspacesCopy), getLocale(), getHref()]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/team"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await getTeam(account);
  if (!result.ok) return <p role="alert">{w.errors[result.error]}</p>;
  const { team } = result;
  if (!team.teamIncluded) return <p data-testid="team-plan-note" className="text-muted">{t.teamNote} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>;
  const manage = hasPermission(account, "members.manage");
  return <>
    <p data-testid="team-seat-usage" className="font-medium">{format(t.seats, { used: formatNumber(locale, team.seatsUsed), limit: formatNumber(locale, team.seatsLimit) })}</p>
    {manage && <InviteForm t={t} roles={w.roles} />}
    <ul className="flex min-w-0 flex-col divide-y divide-line rounded-card border border-line bg-surface">
      <li data-testid="team-owner" data-state="joined" className="flex min-w-0 flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="min-w-0 break-all font-medium">{team.ownerEmail}</span><span className="text-sm text-muted">{w.roles.owner} · {t.joined}</span>
      </li>
      {team.members.map(member => <MemberRow key={member.id} member={member} t={t} roles={w.roles} manage={manage} />)}
    </ul>
  </>;
}
