import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteHeader, SiteFooter } from "@/app/_components/site-chrome";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, listClients, hasPermission } from "@/modules/workspaces/server";
import { format, formatNumber } from "@/modules/i18n";
import { getLocale, getMessages, getHref } from "@/modules/i18n/server";
import teamCopy from "@/messages/dashboard-team";
import workspaceCopy from "@/messages/workspaces";
import { ClientRow, ClientForm } from "../team/workspace-controls";

export function generateMetadata() { return seoMetadata("/dashboard/clients"); }

export default async function ClientsPage() {
  const [t, to] = await Promise.all([getMessages(teamCopy), getHref()]);
  return <div className="flex min-h-screen flex-col bg-ground">
    <SiteHeader><Link href={to("/dashboard")} className={`${quietLinkClass} px-2`}><Icon name="chevron-right" className="rotate-180" />{t.back}</Link></SiteHeader>
    <main className="mx-auto flex w-full max-w-[860px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold">{t.clients}</h1>
      <Suspense fallback={<p className="text-muted">{t.loading}</p>}><ClientsContent /></Suspense>
    </main>
    <SiteFooter />
  </div>;
}

async function ClientsContent() {
  const [user, t, w, locale, to] = await Promise.all([getCurrentUser(), getMessages(teamCopy), getMessages(workspaceCopy), getLocale(), getHref()]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/clients"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await listClients(account, { includeArchived: true });
  if (!result.ok) return <p role="alert">{w.errors[result.error]}</p>;
  if (!result.included) return <p data-testid="clients-plan-note" className="text-muted">{t.clientNote} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>;
  const manage = hasPermission(account, "clients.manage");
  return <>
    <p data-testid="client-usage" className="font-medium">{format(t.clientSlots, {
      used: formatNumber(locale, result.clients.filter(c => !c.archived).length), limit: formatNumber(locale, result.limit),
    })}</p>
    {manage && <section className="rounded-card border border-line bg-surface p-4"><ClientForm t={t} /></section>}
    {result.clients.length ? <ul className="flex min-w-0 flex-col divide-y divide-line rounded-card border border-line bg-surface">
      {result.clients.map(client => <ClientRow key={client.id} client={client} t={t} manage={manage}
        count={format(t.codeCount, { count: formatNumber(locale, client.codeCount) })} href={to(`/dashboard/clients/${client.id}`)} />)}
    </ul> : <p className="text-muted">{t.noClients}</p>}
  </>;
}
