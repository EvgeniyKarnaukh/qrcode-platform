import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteHeader, SiteFooter } from "@/app/_components/site-chrome";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { getMessages, getLocale, getHref } from "@/modules/i18n/server";
import { formatNumber } from "@/modules/i18n";
import copy from "@/messages/dashboard-team";
import { PrintReport } from "../../team/workspace-controls";
import { readClientReport } from "./report-read";

export function generateMetadata() { return seoMetadata("/dashboard/clients/[id]", "/dashboard/clients"); }

export default async function ClientPage({ params }: PageProps<"/[lang]/dashboard/clients/[id]">) {
  const [t, to] = await Promise.all([getMessages(copy), getHref()]);
  return <div className="flex min-h-screen flex-col bg-ground print:bg-white">
    <div className="print:hidden"><SiteHeader><Link className={`${quietLinkClass} px-2`} href={to("/dashboard/clients")}><Icon name="chevron-right" className="rotate-180" />{t.clients}</Link><Link href={to("/dashboard")} className={`${quietLinkClass} px-2`}><Icon name="chevron-right" className="rotate-180" />{t.back}</Link></SiteHeader></div>
    <main className="mx-auto flex w-full max-w-[1000px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12 print:p-0">
      <Suspense fallback={<p className="text-muted">{t.loading}</p>}><ClientContent params={params} /></Suspense>
    </main>
    <div className="print:hidden"><SiteFooter /></div>
  </div>;
}

async function ClientContent({ params }: { params: PageProps<"/[lang]/dashboard/clients/[id]">["params"] }) {
  const [{ id }, user, locale, t, to] = await Promise.all([params, getCurrentUser(), getLocale(), getMessages(copy), getHref()]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/clients/${id}`))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await readClientReport(account, id);
  if (result.state === "forbidden" || result.state === "missing") notFound();
  if (result.state === "plan") return <p data-testid="clients-plan-note">{t.clientNote} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>;
  const { client, rows, included } = result;
  return <>
    <h1 className="font-display text-4xl font-semibold break-words">{client.name}</h1>
    <p className="text-muted">{client.archived ? t.archived : t.active}</p>
    {included ? <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">{t.report}</h2>
      <p className="text-muted">{t.reportPeriod}</p>
      <div className="flex flex-wrap gap-x-5 print:hidden">
        <a data-testid="client-report-csv" href={to(`/dashboard/clients/${client.id}/report`)} download className={quietLinkClass}><Icon name="download" />{t.reportCsv}</a>
        <PrintReport t={t} />
      </div>
    </section> : <p>{t.reportUnavailable} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>}
    {rows.length ? <table data-testid="client-report" className="w-full table-fixed rounded-card border border-line bg-surface text-left text-sm print:border-black">
      <thead><tr className="border-b border-line">
        <th scope="col" className="p-2 sm:p-3">{t.code}</th><th scope="col" className="p-2 sm:p-3">{t.shortLink}</th>
        {included && <th scope="col" className="w-[34%] p-2 sm:p-3 text-right sm:w-[28%]">{t.scans}</th>}
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.id} data-testid="client-report-row" className="border-b border-line last:border-none print:break-inside-avoid">
        <th scope="row" className="p-2 sm:p-3 break-words font-medium"><Link href={to(`/dashboard/scans/${row.id}`)} className={`${quietLinkClass} break-words print:no-underline`}><span className="min-w-0 break-words">{row.name}</span><Icon className="print:hidden" name="chevron-right" /></Link></th>
        <td className="p-2 sm:p-3 break-all">{row.shortLink}</td>
        {included && <td data-testid="client-scans" className="p-2 sm:p-3 text-right tabular-nums">{formatNumber(locale, row.scans)}</td>}
      </tr>)}</tbody>
    </table> : <p className="text-muted">{t.noCodes}</p>}
  </>;
}
