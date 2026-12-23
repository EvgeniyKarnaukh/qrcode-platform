import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteHeader, SiteFooter, navLinkClass } from "@/app/_components/site-chrome";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, listClients, hasPermission } from "@/modules/workspaces/server";
import { format, formatNumber } from "@/modules/i18n";
import { getLocale, getMessages, getHref } from "@/modules/i18n/server";
import teamCopy from "@/messages/dashboard-team";
import workspaceCopy from "@/messages/workspaces";
import { ArchiveClient, ClientForm } from "../team/workspace-controls";

export function generateMetadata() { return seoMetadata("/dashboard/clients"); }

export default async function ClientsPage() {
  const [t, to] = await Promise.all([getMessages(teamCopy), getHref()]);
  return <div className="flex min-h-screen flex-col bg-ground">
    <SiteHeader><Link href={to("/dashboard")} className={navLinkClass}>{t.back}</Link></SiteHeader>
    <main className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-4 sm:px-6 py-8 sm:py-12">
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
    {manage && <section className="rounded-card border border-line bg-surface p-5"><ClientForm t={t} /></section>}
    {result.clients.length ? <ul className="flex flex-col gap-3">
      {result.clients.map(client => <li key={client.id} data-testid="client-row" data-archived={client.archived}
        className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Link data-testid="client-detail" href={to(`/dashboard/clients/${client.id}`)} className="min-w-0 break-words text-lg font-semibold underline underline-offset-4">{client.name}</Link>
          <span className="text-sm text-muted">{client.archived ? t.archived : t.active}</span>
        </div>
        <p data-testid="client-code-count" className="text-sm text-muted">{format(t.codeCount, { count: formatNumber(locale, client.codeCount) })}</p>
        {client.contactEmail && <p className="break-all text-sm text-muted">{client.contactEmail}</p>}
        {manage && <>
          <details className="border-t border-line pt-2">
            <summary data-testid="edit-client" className="cursor-pointer py-2 font-medium">{t.rename}</summary>
            <ClientForm key={`${client.id}:${client.name}:${client.contactEmail}`} client={client} t={t} />
          </details>
          <ArchiveClient key={`${client.id}:${client.archived}`} client={client} t={t} />
        </>}
      </li>)}
    </ul> : <p className="text-muted">{t.noClients}</p>}
  </>;
}
