import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { getCodeForModeration } from "@/modules/codes/server";
import { format } from "@/modules/i18n";
import { hoursUntilDue } from "@/modules/safety";
import { listReports, countOpenReports, type AbuseReport } from "@/modules/safety/server";
import type { AdminMessages } from "@/messages/admin";
import { accountHeading, quietLinkClass } from "@/app/_components/chrome-classes";
import { LogoMark } from "@/app/_components/site-chrome";
import { AdminPage, formatWhen, Notice } from "../_lib/frame";
import { AdminList, Facts, Filters } from "../_lib/list";
import { Decision, ReportHeading } from "./decision";

export function generateMetadata() { return seoMetadata("/admin/reports"); }
const FILTERS = ["open", "actioned", "dismissed", "all"] as const;

export default function AdminReportsPage({ searchParams }: PageProps<"/[lang]/admin/reports">) {
  return <AdminPage section="reports">{async ({ t }) => {
    const sp = await searchParams;
    const status = FILTERS.find(f => f === sp.status) ?? "open";
    const p = t.panel, r = t.reports;
    const filterText = { open: r.filterOpen, actioned: r.filterActioned, dismissed: r.filterDismissed, all: r.filterAll };
    const [open, counts] = await Promise.all([listReports({ status: "open", limit: 200 }), countOpenReports()]);
    const requested = typeof sp.report === "string" ? sp.report : null;
    let selected = requested ? open.find(x => x.id === requested) : !sp.status ? open[0] : undefined;
    if (requested && !selected) {
      // The safety module exposes bounded lists, not an id lookup. Search each filter so
      // any item visible in a decided list can still be opened when the all-list is full.
      const lists = await Promise.all([listReports({ status: "actioned", limit: 200 }), listReports({ status: "dismissed", limit: 200 })]);
      selected = lists.flat().find(x => x.id === requested);
    }
    if (selected) return <ReportView key={selected.id} report={selected} t={t} count={counts.open} notice={sp.notice} />;
    if (!sp.status && !requested) return <div className="flex min-h-[65dvh] flex-col items-center justify-center gap-4 text-center [&>svg]:size-28" data-testid="admin-reports-done">
      <LogoMark /><ReportHeading title={p.allDone} focus={Boolean(sp.notice)} /><Notice value={sp.notice} t={t.notices} /><p className="text-muted">{p.everyAnswered}</p><Link className={quietLinkClass} href="/admin/reports?status=open">{p.allReports}</Link>
    </div>;
    const reports = status === "open" ? open : await listReports({ status, limit: 200 });
    return <>
      <h1 className={accountHeading}>{p.allReports}</h1><Notice value={requested ? "failed" : sp.notice} t={t.notices} /><p className="text-muted">{r.promise}</p>
      <Filters label={t.codes.status} items={FILTERS.map(f => ({ label: filterText[f], href: `/admin/reports?status=${f}`, current: status === f }))} />
      {counts.open > 0 && <Link className={quietLinkClass} href="/admin/reports">{p.oneByOne}</Link>}
      {reports.length ? <AdminList close={p.close} rows={reports.map(report => ({ id: report.id, report: true, first: t.categories[report.category], second: `${report.slug} · ${formatWhen(report.createdAt)}`, right: filterText[report.status], href: `/admin/reports?report=${report.id}` }))} /> : <p className="text-muted">{r.empty}</p>}
    </>;
  }}</AdminPage>;
}

async function ReportView({ report, t, count, notice }: { report: AbuseReport; t: AdminMessages; count: number; notice: string | string[] | undefined }) {
  const p = t.panel;
  const code = report.codeId ? await getCodeForModeration(report.codeId) : null;
  const open = report.status === "open";
  const hours = hoursUntilDue(report.dueAt);
  return <article data-testid={`admin-report-${report.id}`} className="flex min-h-[calc(100dvh-160px)] min-w-0 flex-col gap-5 sm:min-h-0">
    {open && <p className="-mb-3.5 text-muted">{count === 1 ? p.lastOne : format(p.position, { count })}</p>}
    <ReportHeading title={p.reported[report.category]} focus={Boolean(notice)} />
    <Notice value={notice} t={t.notices} />
    <Facts facts={[
      { label: p.codeOpens, value: code?.destination ?? "—", testId: "admin-report-destination" },
      { label: p.code, value: report.codeId ? <Link href={`/admin/codes/${report.codeId}`}>{report.slug}</Link> : report.slug },
      { label: p.codeStatus, value: code ? t.status[code.status] : "—" },
      { label: p.reportedBy, value: report.reporterEmail ?? p.visitor, testId: "admin-report-email" },
      { label: p.received, value: formatWhen(report.createdAt) },
      { label: p.answerBy, value: <>{formatWhen(report.dueAt)} {open && hours < 0 && <span className="text-alert">{format(t.reports.overdue, { hours: Math.abs(Math.round(hours)) })}</span>}</> },
      ...(!open ? [{ label: p.decision, value: `${report.status === "actioned" ? t.reports.filterActioned : t.reports.filterDismissed} · ${formatWhen(report.handledAt)}` }, { label: p.note, value: report.resolutionNote ?? "—" }] : []),
    ]} />
    {report.details && <div><p className="text-muted">{p.theyWrote}</p><p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{report.details}</p></div>}
    {open && <Decision id={report.id} t={p} />}
    <Link className={quietLinkClass} href="/admin/reports?status=open">{p.allReports}</Link>
  </article>;
}
