import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteHeader, SiteFooter, navLinkClass } from "@/app/_components/site-chrome";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, getTeam, hasPermission } from "@/modules/workspaces/server";
import { format, formatNumber } from "@/modules/i18n";
import { getLocale, getMessages, getHref } from "@/modules/i18n/server";
import teamCopy from "@/messages/dashboard-team";
import workspacesCopy from "@/messages/workspaces";
import { InviteForm, MemberControls } from "./workspace-controls";

export function generateMetadata() { return seoMetadata("/dashboard/team"); }

export default async function TeamPage() {
  const [t, to] = await Promise.all([getMessages(teamCopy), getHref()]);
  return <div className="flex min-h-screen flex-col bg-ground">
    <SiteHeader><Link className={navLinkClass} href={to("/dashboard")}>{t.back}</Link></SiteHeader>
    <main className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-4 sm:px-6 py-8 sm:py-12">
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
    <ul className="flex flex-col gap-3">
      <li data-testid="team-owner" data-state="joined" className="rounded-card border border-line bg-surface p-5 flex flex-wrap items-baseline justify-between gap-2">
        <span className="min-w-0 break-all font-medium">{team.ownerEmail}</span><span className="text-muted">{w.roles.owner} · {t.joined}</span>
      </li>
      {team.members.map(member => <li data-testid="team-member" data-role={member.role} data-state={member.state} key={member.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span data-testid="member-email" className="min-w-0 break-all font-medium">{member.email}</span>
          <span className="text-sm text-muted">{w.roles[member.role]} · {t[member.state]}</span>
        </div>
        {manage && <MemberControls key={`${member.id}:${member.role}:${member.state}:${member.inviteExpiresAt}`} member={member} t={t} roles={w.roles} />}
      </li>)}
    </ul>
  </>;
}
