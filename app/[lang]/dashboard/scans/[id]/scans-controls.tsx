"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { format, formatDate, formatNumber, intlLocale, plural, type Locale } from "@/modules/i18n";
import { percent, type CodeStats, type Share } from "@/modules/analytics";
import type { AnalyticsMessages } from "@/messages/analytics";
import { accountHeading, accountPair, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";
import { RowMenu } from "@/app/_components/account/row-menu";
import { Sheet } from "@/app/_components/account/sheet";
import { setCounting, setWeeklyDigest } from "./actions";

type Comparison = { previous: number; change: number | null } | null;
export function ScansControls({ id, name, counting, digestOn, editable, stats, comparison, periods, period, advanced, pageHref, csvHref, pricingHref, t, locale, close, keep, failed }: {
  id: string; name: string; counting: boolean; digestOn: boolean; editable: boolean; stats: CodeStats; comparison: Comparison;
  periods: readonly number[]; period: number; advanced: boolean; pageHref: string; csvHref: string; pricingHref: string;
  t: AnalyticsMessages; locale: Locale; close: string; keep: string; failed: string;
}) {
  const [cut, setCut] = useState<"country" | "device" | "os">("country");
  const [view, setView] = useState<"menu" | "days" | "privacy" | "stop" | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const lock = useRef(false);
  const opener = useRef<HTMLButtonElement>(null);
  const day = (d: string) => formatDate(locale, d, { day: "numeric", month: "short", year: undefined });
  function dismiss() { if (!lock.current) { setView(null); setError(""); } }
  function show(next: typeof view) { if (!lock.current) { setView(next); setError(""); setStatus(""); } }
  function run(action: () => Promise<boolean>, message: string) {
    if (lock.current) return;
    lock.current = true; setError(""); setStatus("");
    start(async () => {
      try {
        if (await action()) { setStatus(message); setView(null); }
        else setError(failed);
      } catch { setError(failed); }
      finally { lock.current = false; }
    });
  }
  const csv = advanced ? <a data-testid="scans-daily-csv" href={csvHref} download className="flex min-h-[52px] items-center text-[17px] font-medium text-ink no-underline">{t.downloadTable}</a> : undefined;
  const sentence = comparison?.previous === 0 ? t.scansNone : comparison && stats.total === comparison.previous ? t.scansSame
    : comparison && comparison.change !== null && comparison.change > 0 ? t.scansMore
    : comparison && comparison.change !== null && comparison.change < 0 ? t.scansLess : t.scansPlain;
  const summary = plural(locale, stats.total, sentence, { days: formatNumber(locale, period), percent: formatNumber(locale, Math.abs(comparison?.change ?? 0)) });
  const periodsControl = <div className="flex flex-col gap-2 sm:w-[420px] sm:max-w-full">
    <nav aria-label={t.periodLabel} className="flex rounded-xl bg-quiet p-1">
      {periods.map(p => <Link key={p} data-testid={`scans-period-${p}`} href={`${pageHref}?days=${p}`} aria-label={format(t.periodDays, { days: p })}
        aria-current={p === period ? "page" : undefined} className={`flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-lg px-1 text-center text-sm font-medium no-underline ${p === period ? "bg-white text-ink shadow-sm" : "text-muted"}`}>
        {p === 365 ? t.shortYear : p === 180 ? format(t.shortMonths, { months: 6 }) : format(t.shortDays, { days: p })}
      </Link>)}
    </nav>
    {!advanced && <p data-testid="advanced-stats-note" className="text-[15px] text-muted">{t.advancedNote} <Link href={pricingHref} className="underline">{t.seePlans}</Link></p>}
  </div>;
  const countryNames = new Intl.DisplayNames([intlLocale(locale)], { type: "region", fallback: "code" });
  const rows: Share[] = cut === "country" ? stats.byCountry : cut === "device" ? stats.byDevice : stats.byOs;
  const displayed = rows.length > 8 ? [...rows.slice(0, 7), { key: "__other", scans: rows.slice(7).reduce((n, r) => n + r.scans, 0) }] : rows;
  const label = (k: string) => k === "__other" ? t.otherRows : cut === "country" ? k === "XX" ? t.unknownCountry : countryNames.of(k) ?? k
    : cut === "device" ? t.device[k as keyof typeof t.device] : t.os[k as keyof typeof t.os];
  const max = Math.max(1, ...stats.byDay.map(d => d.scans));
  return <div className="flex flex-col gap-5">
    <div className="flex items-start justify-between gap-3"><h1 className={accountHeading}>{name}</h1>
      <RowMenu testId="scans-menu" label={t.options} name={name} subtitle={csv} desktopSubtitle={csv}
        open={view === "menu"} onOpen={button => { opener.current = button; show("menu"); }} onClose={dismiss} busy={busy} error={error} closeText={close}
        actions={[
          { label: t.perDay, testId: "scans-per-day", run: () => show("days") },
          { label: digestOn ? t.stopEmail : t.startEmail, testId: "scans-digest", run: () => run(() => setWeeklyDigest(!digestOn), digestOn ? t.digestOff : t.digestOn) },
          ...(editable ? [{ label: counting ? t.stopCounting : t.countAgain, testId: "toggle-counting", run: () => counting ? show("stop") : run(() => setCounting(id, true), t.countingOn) }] : []),
          { label: t.privacyTitle, testId: "scans-how", run: () => show("privacy") },
        ]} />
    </div>
    {!counting && <p className="text-alert">{t.countingOffHint}</p>}
    <p data-testid="scans-status" role="status" className="text-muted empty:hidden">{status}</p>
    <div className="grid gap-5 sm:grid-cols-2 min-[860px]:grid-cols-[minmax(0,1fr)_minmax(0,420px)] sm:items-center">
      <div role="group" aria-label={`${formatNumber(locale, stats.total)} ${summary}`}>
        <p data-testid="scans-total" data-total={stats.total} aria-hidden="true" className={`font-display font-semibold leading-none text-evergreen [overflow-wrap:anywhere] ${formatNumber(locale, stats.total).length >= 7 ? "text-[49px] sm:text-[52px] min-[860px]:text-[62px]" : formatNumber(locale, stats.total).length >= 5 ? "text-[58px] sm:text-[64px] min-[860px]:text-[88px]" : "text-[72px] sm:text-[88px]"}`}>{formatNumber(locale, stats.total)}</p>
        <p data-testid={comparison ? "scans-comparison" : undefined} aria-hidden="true" className="mt-2 text-muted">{summary}</p>
      </div>
    {stats.total > 0 && <div aria-hidden="true" className="sm:col-span-2 sm:row-start-2">
      <div className={`flex h-[130px] items-end sm:h-[210px] ${period === 7 ? "gap-3" : period === 30 ? "gap-1" : period === 90 ? "gap-[2px]" : "gap-0"}`}>
        {stats.byDay.map((d,i) => <div key={d.day} title={`${day(d.day)}: ${formatNumber(locale,d.scans)}`}
          className={`min-w-0 flex-1 rounded-t-[4px] ${d.scans === 0 ? "bg-line" : i === stats.byDay.length-1 ? "bg-evergreen" : "bg-[#9adfd6]"}`}
          style={{height: `${d.scans ? Math.max(4, 100*d.scans/max) : 2}%`}} />)}
      </div><div className="flex justify-between border-t border-line pt-2 text-sm text-muted"><span>{day(stats.from)}</span><span>{t.today}</span></div>
    </div>}
    <div className="sm:col-start-2 sm:row-start-1">{periodsControl}</div>
    </div>
    {stats.total === 0 ? <p className="text-muted">{t.noScans}</p> : <section className="space-y-5">
      <div role="group" aria-label={t.breakdown} className="flex border-b border-line">
        {(["country", "device", "os"] as const).map((c,i) => <button key={c} type="button" data-testid={`scans-cut-${c}`} aria-pressed={cut === c} onClick={() => setCut(c)}
          className={`min-h-12 flex-1 px-1 font-semibold [overflow-wrap:anywhere] ${cut===c ? "text-ink shadow-[inset_0_-2px_0_var(--color-ink)]" : "text-muted"}`}>{[t.byCountry,t.byDevice,t.byOs][i]}</button>)}
      </div>
      <ul className="space-y-4">{displayed.map(r => <li key={r.key} data-testid="scans-share" data-count={r.scans} className="space-y-1">
        <div className="flex justify-between gap-3 text-[15px]"><span className="[overflow-wrap:anywhere]">{label(r.key)}</span><span className="shrink-0 tabular-nums text-muted">{format(t.shareValue,{scans:formatNumber(locale,r.scans),percent:percent(r.scans,stats.total)})}</span></div>
        <div aria-hidden="true" className="h-2 rounded-full bg-quiet"><div className="h-2 rounded-full bg-evergreen" style={{width:`${percent(r.scans,stats.total)}%`}} /></div>
      </li>)}</ul>
    </section>}
    {view && view !== "menu" && <Sheet open onClose={dismiss} label={view === "days" ? t.perDay : view === "privacy" ? t.privacyTitle : t.stopTitle}
      testId={`scans-${view}-sheet`} opener={opener} busy={busy}>
      <h2 className={accountSheetHeading}>{view === "days" ? t.perDay : view === "privacy" ? t.privacyTitle : t.stopTitle}</h2>
      {view === "days" && <div className="max-h-[55dvh] overflow-y-auto"><table className="w-full text-[15px]"><thead><tr><th className="text-left">{t.colDay}</th><th className="text-right">{t.colScans}</th></tr></thead><tbody>
        {[...stats.byDay].reverse().map(d => <tr key={d.day} className="border-t border-line"><td className="py-2">{day(d.day)}</td><td className="py-2 text-right tabular-nums">{formatNumber(locale,d.scans)}</td></tr>)}
      </tbody></table></div>}
      {view === "privacy" && <><p>{t.privacyText}</p><p className="text-muted">{t.utcNote}</p></>}
      {view === "stop" ? <><p>{t.stopText}</p>{error && <p role="alert" className="text-alert">{error}</p>}
        <div className={accountPair}><button type="button" data-testid="stop-counting-yes" disabled={busy} className={accountPrimary} onClick={() => run(() => setCounting(id,false),t.countingOff)}>{t.stopYes}</button>
          <button type="button" data-testid="stop-counting-keep" data-sheet-focus disabled={busy} onClick={dismiss} className={accountQuiet}>{keep}</button></div></>
        : <button type="button" className={accountQuiet} onClick={dismiss}>{close}</button>}
    </Sheet>}
  </div>;
}
