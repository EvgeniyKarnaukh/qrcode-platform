import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { getOverview } from "@/modules/admin/server";
import { formatPrice } from "@/modules/i18n";
import { AdminPage, cardClass } from "./_lib/frame";

export function generateMetadata() {
  return seoMetadata("/admin");
}

export default function AdminOverviewPage() {
  return (
    <AdminPage section="overview">
      {async ({ t }) => {
        const o = await getOverview();
        const s = t.overview;
        const revenue = Object.entries(o.ordersMonth.revenue)
          .map(([cur, amount]) => formatPrice("en", amount, cur.toUpperCase()))
          .join(" · ");
        return (
          <>
            <h1 className="font-display text-3xl font-semibold">{s.title}</h1>
            {!o.linkCheckConfigured ? (
              <p role="alert" className="rounded-control bg-alert-soft px-4 py-3 font-medium text-alert">
                {s.linkCheckOff}
              </p>
            ) : null}
            <Group title={s.safety}>
              <Stat label={s.openReports} value={o.reports.open} href="/admin/reports" alert={o.reports.open > 0} />
              <Stat label={s.overdue} value={o.reports.overdue} href="/admin/reports" alert={o.reports.overdue > 0} />
              <Stat label={s.paused} value={o.codes.blocked} href="/admin/codes?status=blocked" />
            </Group>
            <Group title={s.sales}>
              <Stat label={s.paidToday} value={o.ordersToday.count} href="/admin/orders?status=paid" />
              <Stat label={s.paidMonth} value={o.ordersMonth.count} href="/admin/orders?status=paid" />
              <Stat label={s.revenueMonth} value={revenue || "—"} />
            </Group>
            <Group title={s.codes}>
              <Stat label={s.working} value={o.codes.active} href="/admin/codes?status=active" />
              <Stat label={s.archived} value={o.codes.archived} href="/admin/codes?status=archived" />
              <Stat label={s.refunded} value={o.codes.refunded} href="/admin/codes?status=refunded" />
              <Stat label={s.disputed} value={o.codes.disputed} href="/admin/codes?status=disputed" />
            </Group>
            <Group title={s.people}>
              <Stat label={s.users} value={o.userCount} href="/admin/users" />
              <Stat label={s.waitlist} value={o.waitlistCount} href="/admin/waitlist" />
            </Group>
          </>
        );
      }}
    </AdminPage>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{children}</div>
    </section>
  );
}

function Stat({ label, value, href, alert }: { label: string; value: number | string; href?: string; alert?: boolean }) {
  const body = (
    <>
      <span className="text-sm text-muted">{label}</span>
      <span className="flex items-center justify-between gap-2">
        <span className={`font-display text-3xl font-semibold ${alert ? "text-alert" : ""}`}>{value}</span>
        {href ? <Icon name="chevron-right" className="text-muted" /> : null}
      </span>
    </>
  );
  return href ? (
    <Link href={href} className={`${cardClass} flex flex-col gap-1 text-ink no-underline hover:border-ink`}>
      {body}
    </Link>
  ) : (
    <div className={`${cardClass} flex flex-col gap-1`}>{body}</div>
  );
}
