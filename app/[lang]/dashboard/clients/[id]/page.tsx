import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { accountHeading, accountQuiet } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { getMessages, getLocale, getHref } from "@/modules/i18n/server";
import { formatNumber } from "@/modules/i18n";
import copy from "@/messages/dashboard-team";
import chromeCopy from "@/messages/site-chrome";
import workspaceCopy from "@/messages/workspaces";
import { ClientHeading } from "../client-controls";
import { readClientReport } from "./report-read";

export function generateMetadata() { return seoMetadata("/dashboard/clients/[id]", "/dashboard/clients"); }

export default async function ClientPage({ params }: PageProps<"/[lang]/dashboard/clients/[id]">) {
  const [t, to] = await Promise.all([getMessages(copy), getHref()]);
  return <div className="flex flex-col bg-white">
    <div className="flex min-h-dvh flex-col print:min-h-0">
      <div className="print:hidden"><AccountHeader active="clients" parent="clients" /></div>
      <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16 print:max-w-none print:p-0">
        <Link href={to("/dashboard/clients")} className="mb-4 hidden min-h-11 items-center gap-1 text-muted no-underline sm:inline-flex print:hidden"><Icon name="chevron-left" />{t.clients}</Link>
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}><ClientContent params={params} /></Suspense>
      </main>
      <Landscape />
    </div>
    <div className="print:hidden"><SiteFooter languages /></div>
  </div>;
}

async function ClientContent({ params }: { params: PageProps<"/[lang]/dashboard/clients/[id]">["params"] }) {
  const [{ id }, user, locale, t, to, chrome, w] = await Promise.all([params, getCurrentUser(), getLocale(), getMessages(copy), getHref(), getMessages(chromeCopy), getMessages(workspaceCopy)]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/clients/${id}`))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await readClientReport(account, id, locale);
  if (result.state === "forbidden" || result.state === "missing") notFound();
  if (result.state === "plan") return <><h1 className={accountHeading}>{t.clients}</h1><p data-testid="clients-plan-note">{t.clientNote} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p></>;
  const { client, rows, included } = result;
  const max = rows.reduce((value, row) => Math.max(value, row.scans), 0);
  const total = rows.reduce((value, row) => value + row.scans, 0);
  return <>
    <div className="print:hidden">
      <ClientHeading client={client} manage={hasPermission(account, "clients.manage")} included={included} t={t} closeText={chrome.close} failedText={w.errors.failed} />
      {included ? !!rows.length && <div className="my-7">
        <p data-testid="client-total" className="font-display text-[72px] font-semibold leading-none text-evergreen tracking-[-.01em] [overflow-wrap:anywhere] sm:text-[88px]">{formatNumber(locale, total)}</p>
        <p className="mt-2 text-muted">{t.reportPeriod}</p>
      </div> : <p className="my-7">{t.reportUnavailable} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>}
      {rows.length ? <>
        <ul className="mt-7 flex flex-col gap-5">
          {rows.map(row => <li key={row.id} data-testid="client-report-row">
            <div className="flex items-start justify-between gap-4">
              <Link href={to(`/dashboard/scans/${row.id}`)} className="min-w-0 font-medium text-ink no-underline [overflow-wrap:anywhere] hover:text-evergreen">{row.name}</Link>
              {included && <span data-testid="client-scans" className="font-semibold tabular-nums">{formatNumber(locale, row.scans)}</span>}
            </div>
            {included && <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded bg-quiet"><div className="h-full rounded bg-aqua" style={{ width: `${max ? row.scans / max * 100 : 0}%` }} /></div>}
          </li>)}
        </ul>
        {included && <a data-testid="client-report-csv" href={to(`/dashboard/clients/${client.id}/report`)} download className={`${accountQuiet} mt-8 w-full sm:w-auto`}>{t.downloadReport}</a>}
      </> : <p className="mt-7 text-muted">{t.noCodes}</p>}
    </div>
    <div className="hidden print:block">
      <h1 className="font-display text-4xl font-semibold break-words">{client.name}</h1>
      <p className="text-muted">{client.archived ? t.archived : t.active}</p>
      {included && <><h2 className="text-xl font-semibold">{t.report}</h2><p>{t.reportPeriod}</p></>}
    </div>
    {!!rows.length && <table data-testid="client-report" className="hidden w-full table-fixed border border-black text-left text-sm print:table">
      <thead><tr className="border-b border-line">
        <th scope="col" className="p-3">{t.code}</th><th scope="col" className="p-3">{t.shortLink}</th>
        {included && <th scope="col" className="w-[28%] p-3 text-right">{t.scans}</th>}
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.id} className="border-b border-line last:border-none print:break-inside-avoid">
        <th scope="row" className="p-3 break-words font-medium">{row.name}</th>
        <td className="p-3 break-all">{row.shortLink}</td>
        {included && <td className="p-3 text-right tabular-nums">{formatNumber(locale, row.scans)}</td>}
      </tr>)}</tbody>
    </table>}
    {!rows.length && <p className="hidden print:block">{t.noCodes}</p>}
  </>;
}
