import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { getOverview } from "@/modules/admin/server";
import { countOpenCancellations } from "@/modules/billing/server";
import { format, formatPrice, plural } from "@/modules/i18n";
import { accountHeading, accountPrimary } from "@/app/_components/chrome-classes";
import { LogoMark } from "@/app/_components/site-chrome";
import { AdminPage, formatWhen } from "./_lib/frame";

export function generateMetadata() { return seoMetadata("/admin"); }

export default function AdminOverviewPage() {
  return <AdminPage section="overview">{async ({ t }) => {
    const [o, cancellations] = await Promise.all([getOverview(), countOpenCancellations()]);
    const p = t.panel;
    const amounts = Object.entries(o.ordersMonth.revenue).map(([currency, amount]) => formatPrice("en", amount, currency.toUpperCase()));
    const month = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(new Date());
    const rows = [
      [p.paidToday, o.ordersToday.count, "/admin/orders?status=paid", true],
      [p.paidMonth, o.ordersMonth.count, "/admin/orders?status=paid", true],
      [p.working, o.codes.active, "/admin/codes?status=active", true],
      [p.accounts, o.userCount, "/admin/users", true],
      [p.refunded, o.codes.refunded, "/admin/codes?status=refunded", true],
      [p.paused, o.codes.blocked, "/admin/codes?status=blocked", false],
      [p.disputed, o.codes.disputed, "/admin/codes?status=disputed", false],
      [p.archived, o.codes.archived, "/admin/codes?status=archived", false],
      [p.cancellations, cancellations, "/admin/cancellations", false],
      [p.waitlist, o.waitlistCount, "/admin/waitlist", false],
    ] as const;
    return <>
      <h1 className={accountHeading}>{t.nav.overview}</h1>
      {!o.linkCheckConfigured && <p role="alert" className="rounded-control bg-alert-soft px-4 py-3 font-medium text-alert">{t.overview.linkCheckOff}</p>}
      <div className="grid min-w-0 gap-[26px] sm:grid-cols-2 sm:items-start sm:gap-14">
        {o.reports.open ? <section data-testid="admin-reports-wait" className="rounded-[20px] bg-[#ffece5] p-[22px]">
          <h2 className="font-display text-[25px] font-semibold leading-tight">{plural("en", o.reports.open, p.reportsWait)}</h2>
          <p className={`mt-1.5 mb-4 ${o.reports.overdue ? "text-alert" : ""}`}>{o.reports.overdue ? plural("en", o.reports.overdue, p.lateReports) : format(p.answerFirst, { when: formatWhen(o.nearestDeadline) })}</p>
          <Link className={accountPrimary} href="/admin/reports">{p.look}</Link>
        </section> : <section data-testid="admin-reports-done" className="flex items-center gap-4 rounded-[20px] bg-evergreen-soft p-[22px] [&>svg]:size-14"><LogoMark /><h2 className="font-display text-[22px] font-semibold leading-tight">{p.allAnswered}</h2></section>}
        <div className="min-w-0">
          <p className="text-muted">{format(p.monthSales, { month })}</p>
          {(amounts.length ? amounts : ["€0"]).map(amount => <div key={amount} className={`font-display font-semibold leading-[1.05] text-evergreen [overflow-wrap:anywhere] ${amount.length > 10 ? "text-[36px]" : amount.length > 7 ? "text-[48px]" : "text-[72px] sm:text-[88px]"}`}>{amount}</div>)}
          <div className="mt-3.5 border-t border-line">{rows.filter(([, count,, always]) => always || count).map(([label,count,href]) => <Link key={label} href={href} className="flex min-h-11 items-center justify-between gap-3 border-b border-line py-3.5 text-ink no-underline"><span className="text-muted">{label}</span><span className="font-semibold tabular-nums">{count.toLocaleString("en")}</span></Link>)}</div>
        </div>
      </div>
    </>;
  }}</AdminPage>;
}
