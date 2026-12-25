import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { getCodeForModeration } from "@/modules/codes/server";
import { format } from "@/modules/i18n";
import { hoursUntilDue } from "@/modules/safety";
import { listReports, type AbuseReport } from "@/modules/safety/server";
import adminMessages from "@/messages/admin";
import { decideReportAction } from "../actions";
import { AdminPage, cardClass, dangerButton, fieldClass, formatWhen, Notice, smallButton } from "../_lib/frame";

export function generateMetadata() {
  return seoMetadata("/admin/reports");
}

const FILTERS = ["open", "actioned", "dismissed", "all"] as const;

export default function AdminReportsPage({ searchParams }: PageProps<"/[lang]/admin/reports">) {
  return (
    <AdminPage section="reports">
      {async ({ t }) => {
        const sp = await searchParams;
        const status = FILTERS.find((f) => f === sp.status) ?? "open";
        const reports = await listReports({ status });
        const r = t.reports;
        const filterText = { open: r.filterOpen, actioned: r.filterActioned, dismissed: r.filterDismissed, all: r.filterAll };
        return (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h1 className="font-display text-3xl font-semibold">{r.title}</h1>
              <p className="text-muted">{r.promise}</p>
            </div>
            <Notice value={sp.notice} t={t.notices} />
            <div className="flex flex-wrap items-center gap-x-4">
              <Icon name="search" className="text-muted" />
              {FILTERS.map((f) => (
                <Link
                  key={f}
                  href={`/admin/reports?status=${f}`}
                  aria-current={f === status ? "page" : undefined}
                  className={`${quietLinkClass} aria-[current=page]:font-semibold aria-[current=page]:underline`}
                >
                  {filterText[f]}
                </Link>
              ))}
            </div>
            {reports.length === 0 ? <p className="text-muted">{r.empty}</p> : null}
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} t={t} />
            ))}
          </>
        );
      }}
    </AdminPage>
  );
}

async function ReportCard({ report, t }: { report: AbuseReport; t: typeof adminMessages.en }) {
  const r = t.reports;
  const hours = hoursUntilDue(report.dueAt);
  const overdue = hours < 0;
  const destination = report.codeId ? await getCodeForModeration(report.codeId) : null;
  return (
    <article data-testid={`admin-report-${report.id}`} className={`${cardClass} flex min-w-0 flex-col gap-3 ${report.status === "open" && overdue ? "border-2 border-alert" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="max-w-full overflow-x-auto whitespace-nowrap font-mono text-lg font-semibold">{report.slug}</h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-alert-soft px-3 py-1 font-medium text-alert">{t.categories[report.category]}</span>
          {report.status === "open" ? (
            <span className={`rounded-full px-3 py-1 font-medium ${overdue ? "bg-alert text-white" : "bg-ground"}`}>
              {format(overdue ? r.overdue : r.due, { hours: Math.abs(Math.round(hours)) })}
            </span>
          ) : (
            <span className="text-muted">{format(r.handled, { when: formatWhen(report.handledAt) })}</span>
          )}
        </div>
      </div>
      <dl className="grid min-w-0 grid-cols-[max-content_1fr] gap-x-4 gap-y-1 overflow-x-auto text-[15px]" data-testid="admin-report-values" tabIndex={0} aria-label={report.slug}>
        <dt className="text-muted">{t.code.opens}</dt>
        <dd className="whitespace-nowrap" data-testid="admin-report-destination">{destination?.destination ?? "—"}</dd>
        <dt className="text-muted">{t.codes.status}</dt>
        <dd>{destination ? t.status[destination.status] : "—"}</dd>
        <dt className="text-muted">{r.reporter}</dt>
        <dd className="whitespace-nowrap" data-testid="admin-report-email">{report.reporterEmail ?? r.anonymous}</dd>
        <dt className="text-muted">{r.received}</dt>
        <dd>{formatWhen(report.createdAt)}</dd>
      </dl>
      {report.details ? <p className="rounded-control bg-ground px-4 py-3 whitespace-pre-wrap break-words">{report.details}</p> : null}
      {report.resolutionNote ? <p className="break-words text-sm text-muted">{report.resolutionNote}</p> : null}
      {report.status === "open" ? (
        <form action={decideReportAction} className="flex flex-col gap-2 border-t border-line pt-3">
          <input type="hidden" name="reportId" value={report.id} />
          <input name="note" required maxLength={2000} placeholder={r.notePlaceholder} aria-label={r.notePlaceholder} className={fieldClass} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" name="decision" value="pause" className={dangerButton}>
              {r.pause}
            </button>
            <button type="submit" name="decision" value="dismiss" className={smallButton}>
              {r.dismiss}
            </button>
            {report.codeId ? (
              <Link href={`/admin/codes/${report.codeId}`} className={quietLinkClass}>
                {r.openCode}<Icon name="chevron-right" />
              </Link>
            ) : null}
          </div>
        </form>
      ) : null}
    </article>
  );
}
