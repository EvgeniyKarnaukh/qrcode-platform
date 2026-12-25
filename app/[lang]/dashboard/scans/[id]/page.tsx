import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ADVANCED_PERIODS, PERIODS, parseAdvancedPeriod, parsePeriod, percent, type CodeStats, type Share } from "@/modules/analytics";
import { getAdvancedCodeStats, getCodeStats, getDigestEnabled } from "@/modules/analytics/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { getCurrentUser } from "@/modules/auth/server";
import { format, formatDate, formatNumber, intlLocale, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type AnalyticsMessages } from "@/messages/analytics";
import { buttonSecondary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { setCounting, setWeeklyDigest } from "./actions";

export function generateMetadata() {
  return seoMetadata("/dashboard/scans/[id]");
}

export default async function ScansPage({ params, searchParams }: PageProps<"/[lang]/dashboard/scans/[id]">) {
  const [t, to] = await Promise.all([getMessages(messages), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={`${quietLinkClass} px-2`}><Icon name="chevron-right" className="rotate-180" />
          {t.back}
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1000px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12">
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
          <Stats params={params} searchParams={searchParams} t={t} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Stats({
  params,
  searchParams,
  t,
}: Pick<PageProps<"/[lang]/dashboard/scans/[id]">, "params" | "searchParams"> & { t: AnalyticsMessages }) {
  const [{ id }, query, user, locale, to] = await Promise.all([params, searchParams, getCurrentUser(), getLocale(), getHref()]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/scans/${id}`))}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.read")) notFound();
  const advanced = can(await getEntitlements(account.accountId), "advanced_stats");
  const period = advanced ? parseAdvancedPeriod(query.days) : parsePeriod(query.days);
  const [result, digestOn] = await Promise.all([
    advanced ? getAdvancedCodeStats(account.accountId, id, parseAdvancedPeriod(query.days)) : getCodeStats(account.accountId, id, parsePeriod(query.days)).then(r => r ? { ...r, comparison: null } : null),
    getDigestEnabled(user.id),
  ]);
  if (!result) notFound();
  const { code, stats } = result;
  const name = code.name ?? code.slug;
  const day = (d: string) => formatDate(locale, d, { day: "numeric", month: "short", year: undefined });

  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-4xl font-semibold break-words">{format(t.heading, { name })}</h1>
        <nav aria-label={t.periodLabel} className="flex flex-wrap items-center gap-x-4">
          <Icon name="stats" className="text-muted" />
          {(advanced ? ADVANCED_PERIODS : PERIODS).map((p) => (
            <Link
              key={p}
              href={`${to(`/dashboard/scans/${id}`)}?days=${p}`}
              aria-current={p === period ? "page" : undefined}
              className={`${quietLinkClass} ${p === period ? "font-semibold! text-evergreen-deep! underline! underline-offset-4" : ""}`}
            >
              {format(t.periodDays, { days: p })}
            </Link>
          ))}
        </nav>
        {advanced ? <a data-testid="scans-daily-csv" href={to(`/dashboard/scans/${id}/daily-csv?days=${period}`)} download className={`${quietLinkClass} self-start`}><Icon name="download" />{t.dailyCsv}</a>
          : <p data-testid="advanced-stats-note" className="text-sm text-muted">{t.advancedNote} <Link href={to("/pricing")} className="underline">{t.seePlans}</Link></p>}
      </div>

      <section className="flex flex-col gap-1 rounded-card border border-line bg-surface p-4 sm:p-6">
        <p className="font-display text-4xl font-semibold break-words sm:text-5xl">{plural(locale, stats.total, t.total)}</p>
        <p className="text-muted">{format(t.totalHint, { from: day(stats.from), to: day(stats.to) })}</p>
        {result.comparison ? <p data-testid="scans-comparison" className="text-muted">
          {format(t.previousPeriod, { total: plural(locale, result.comparison.previous, t.total) })}
          {result.comparison.change !== null ? <> · {format(t.changePercent, { change: new Intl.NumberFormat(locale, { signDisplay: "exceptZero" }).format(result.comparison.change) })}</> : null}
        </p> : null}
        {!code.analyticsEnabled ? <p className="mt-2 text-alert">{t.countingOffHint}</p> : null}
      </section>

      {stats.total === 0 ? (
        <p className="rounded-card border border-line bg-surface p-4 sm:p-6 text-muted">{t.noScans}</p>
      ) : (
        <>
          <DayChart stats={stats} t={t} locale={locale} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <ShareList title={t.byCountry} rows={stats.byCountry} total={stats.total} label={countryLabel(locale, t)} locale={locale} shareValue={t.shareValue} />
            <ShareList title={t.byDevice} rows={stats.byDevice} total={stats.total} label={(k) => t.device[k]} locale={locale} shareValue={t.shareValue} />
            <ShareList title={t.byOs} rows={stats.byOs} total={stats.total} label={(k) => t.os[k]} locale={locale} shareValue={t.shareValue} />
          </div>
        </>
      )}

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-lg font-semibold">{code.analyticsEnabled ? t.countingOn : t.countingOff}</h2>
          <p className="text-muted">{code.analyticsEnabled ? t.privacyText : t.countingOffHint}</p>
          {hasPermission(account, "codes.edit") ? <form action={setCounting.bind(null, code.id, !code.analyticsEnabled)}>
            <button data-testid="toggle-counting" type="submit" className={buttonSecondary}>
              {code.analyticsEnabled ? t.turnOff : t.turnOn}
            </button>
          </form> : null}
        </div>
        <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-lg font-semibold">{t.digestTitle}</h2>
          <p className="text-muted">{digestOn ? t.digestOn : t.digestOff}</p>
          <form action={setWeeklyDigest.bind(null, !digestOn)}>
            <button type="submit" className={buttonSecondary}>
              {digestOn ? t.digestTurnOff : t.digestTurnOn}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

function countryLabel(locale: Locale, t: AnalyticsMessages) {
  const names = new Intl.DisplayNames([intlLocale(locale)], { type: "region", fallback: "code" });
  return (code: string) => (code === "XX" ? t.unknownCountry : (names.of(code) ?? code));
}

/** Bars for every day of the period; the table below carries the same numbers for screen readers. */
function DayChart({ stats, t, locale }: { stats: CodeStats; t: AnalyticsMessages; locale: Locale }) {
  const max = Math.max(1, ...stats.byDay.map((d) => d.scans));
  const day = (d: string) => formatDate(locale, d, { day: "numeric", month: "short", year: undefined });
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:p-6">
      <h2 className="text-lg font-semibold">{t.byDay}</h2>
      <div aria-hidden="true" className={`flex h-40 items-end ${stats.byDay.length > 90 ? "gap-0" : "gap-[2px]"}`}>
        {stats.byDay.map((d) => (
          <div
            key={d.day}
            title={`${day(d.day)}: ${formatNumber(locale, d.scans)}`}
            className={`min-w-0 flex-1 rounded-t-[3px] ${d.scans > 0 ? "bg-evergreen" : "bg-line"}`}
            style={{ height: `${d.scans > 0 ? Math.max(4, (d.scans / max) * 100) : 2}%` }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="flex justify-between text-sm text-muted">
        <span>{day(stats.from)}</span>
        <span>{day(stats.to)}</span>
      </div>
      <details className="group/row">
        <summary data-testid="scans-table-toggle" className={`${quietLinkClass} list-none [&::-webkit-details-marker]:hidden`}><Icon name="stats" />{t.byDayTable}<Icon name="chevron-down" className="group-open/row:rotate-180" /></summary>
        <table className="mt-3 w-full max-w-sm text-sm">
          <thead>
            <tr>
              <th className="py-1 text-left font-medium text-muted">{t.colDay}</th>
              <th className="py-1 text-right font-medium text-muted">{t.colScans}</th>
            </tr>
          </thead>
          <tbody>
            {[...stats.byDay].reverse().map((d) => (
              <tr key={d.day} className="border-t border-line">
                <td className="py-1">{day(d.day)}</td>
                <td className="py-1 text-right tabular-nums">{formatNumber(locale, d.scans)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

function ShareList<K extends string>({
  title,
  rows,
  total,
  label,
  locale,
  shareValue,
}: {
  shareValue: string;
  title: string;
  rows: Share<K>[];
  total: number;
  label: (key: K) => string;
  locale: Locale;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="flex flex-col gap-3">
        {rows.slice(0, 8).map((r) => (
          <li key={r.key} className="flex flex-col gap-1">
            <div className="flex justify-between gap-3 text-[15px]">
              <span className="truncate">{label(r.key)}</span>
              <span className="tabular-nums text-muted">
                {format(shareValue, { scans: formatNumber(locale, r.scans), percent: percent(r.scans, total) })}
              </span>
            </div>
            <div aria-hidden="true" className="h-2 rounded-full bg-line">
              <div className="h-2 rounded-full bg-evergreen" style={{ width: `${percent(r.scans, total)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
