import Link from "next/link";
import { accountHeading, accountPrimary, accountQuiet } from "@/app/_components/chrome-classes";
import { sourceCopy as c } from "@/messages/found/admin";
import found from "@/messages/found";
import { sourceReport } from "@/modules/marketing/server";
import { shareUrl } from "@/modules/marketing";
import { createMatrix, matrixToSvg } from "@/modules/qr-render";
import { AdminPage } from "../_lib/frame";
import { ShareLinks } from "./share-links";
import { seoMetadata } from "@/app/_lib/seo";

export function generateMetadata() { return seoMetadata("/admin/sources"); }
const money = (cents: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);
const periods = { "7": c.days7, "30": c.days30, "90": c.days90, all: c.all } as const;

export default function SourcesPage({ searchParams }: PageProps<"/[lang]/admin/sources">) {
  return <AdminPage section="sources">{async () => {
    const sp = await searchParams;
    const period = typeof sp.period === "string" && Object.hasOwn(periods, sp.period) ? sp.period as keyof typeof periods : "30";
    const touch = sp.touch === "first" ? "first" : "last";
    const { sources, found: answers, links } = await sourceReport(period, touch);
    const href = (p: string, t: string) => "/admin/sources?" + new URLSearchParams({ period: p, touch: t });
    const rows = [...sources].sort((a,b) => Number(b.livemode) - Number(a.livemode) || b.orders - a.orders);
    // Stacked cells on narrow screens, labelled by their table headers for assistive technology.
    const cell = "p-2 text-sm [overflow-wrap:anywhere] max-w-[190px] sm:p-2";
    return <>
      <h1 className={accountHeading}>{c.title}</h1>
      <p className="text-muted"><a href="https://analytics.google.com/analytics/web/" className="underline">{c.note}</a></p>
      <div className="flex flex-wrap gap-2">{Object.entries(periods).map(([p,label]) => <Link data-testid={"source-period-" + p} aria-current={p === period ? "page" : undefined} key={p} href={href(p,touch)} className={p === period ? accountPrimary : accountQuiet}>{label}</Link>)}</div>
      <h2 className="font-display text-2xl font-semibold">{c.orders}</h2>
      <div className="flex flex-wrap gap-2">{(["first","last"] as const).map(t => <Link data-testid={"source-touch-" + t} key={t} href={href(period,t)} aria-current={t === touch ? "page" : undefined} className={t === touch ? accountPrimary : accountQuiet}>{c[t]}</Link>)}</div>
      <p className="text-sm text-muted">{c.revenueNote}</p>
      <div className="hidden sm:block">
        <table data-testid="sources-table-desktop" className="w-full table-fixed text-left">
          <thead><tr className="border-b border-line">{[c.source,c.medium,c.campaign,c.mode,c.purchases,c.euros,c.average,c.stopped].map(label => <th className={cell} key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{rows.map((r,i) => <tr className="border-b border-line" key={i}>
            {[r.source ?? c.unknown, r.medium || "—", r.campaign || "—", r.livemode ? c.live : c.test, r.orders, money(r.euros), money(r.average), r.stopped].map((v,j) => <td key={j} className={cell}>{v}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <div data-testid="sources-table-mobile" className="sm:hidden">{rows.map((r,i) => <dl key={i} className="grid grid-cols-2 gap-1 border-b border-line py-3 text-sm [overflow-wrap:anywhere]">
        <dt>{c.source}</dt><dd className="font-semibold">{r.source ?? c.unknown}</dd>
        <dt>{c.medium}</dt><dd>{r.medium || "—"}</dd><dt>{c.campaign}</dt><dd>{r.campaign || "—"}</dd>
        <dt>{c.mode}</dt><dd>{r.livemode ? c.live : c.test}</dd><dt>{c.purchases}</dt><dd>{r.orders}</dd>
        <dt>{c.euros}</dt><dd>{money(r.euros)}</dd><dt>{c.average}</dt><dd>{money(r.average)}</dd><dt>{c.stopped}</dt><dd>{r.stopped}</dd>
      </dl>)}</div>
      <h2 className="font-display text-2xl font-semibold">{c.responses}</h2>
      {answers.length === 0 ? <p className="text-muted">{c.empty}</p> : <table data-testid="found-table" className="w-full table-fixed text-left">
        <thead><tr className="border-b border-line">{[c.answer,c.mode,c.purchases,c.euros].map(label => <th className={cell} key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{answers.map(r => <tr key={r.answer + r.livemode} className="border-b border-line"><td className={cell}>{found.en[r.answer]}</td><td className={cell}>{r.livemode ? c.live : c.test}</td><td className={cell}>{r.orders}</td><td className={cell}>{money(r.euros)}</td></tr>)}</tbody>
      </table>}
      <ShareLinks t={c} links={links.map(l => {
        const url = shareUrl(l);
        const matrix = l.channel === "print" ? createMatrix(url) : null;
        return { id: l.id, name: l.name, channel: l.channel, url, archived: l.archived_at !== null,
          qr: matrix ? "data:image/svg+xml," + encodeURIComponent(matrixToSvg(matrix)) : null };
      })} />
    </>;
  }}</AdminPage>;
}
