import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { contractsForRequest, getCancellation, listCancellations, type Cancellation } from "@/modules/billing/server";
import { format, formatDate, formatPrice } from "@/modules/i18n";
import type { AdminMessages } from "@/messages/admin";
import { accountHeading, quietLinkClass } from "@/app/_components/chrome-classes";
import { AdminPage, formatWhen } from "../_lib/frame";
import { AdminList, Facts, Filters } from "../_lib/list";
import { Answer } from "./answer";

export function generateMetadata() { return seoMetadata("/admin/cancellations"); }

const FILTERS = ["open", "done", "dismissed"] as const;
const price = (cents: number, currency: string) => formatPrice("en", cents, currency.toUpperCase());

export default function AdminCancellationsPage({ searchParams }: PageProps<"/[lang]/admin/cancellations">) {
  return <AdminPage section="cancellations">{async ({ t }) => {
    const sp = await searchParams;
    const c = t.cancellations;
    const notice = typeof sp.notice === "string" && Object.hasOwn(c.notices, sp.notice) ? sp.notice as keyof typeof c.notices : null;
    const line = notice && <p role="status" data-testid="admin-cancel-notice" className={`text-[15px] font-medium ${notice === "done" || notice === "closed" ? "" : "text-alert"}`}>{c.notices[notice]}</p>;
    if (typeof sp.id === "string") {
      const found = await getCancellation(sp.id);
      if (!found) notFound();
      return <Details key={found.id + found.status} item={found} t={t} notice={line} />;
    }
    const status = FILTERS.find((f) => f === sp.status) ?? "open";
    const names = { open: c.waiting, done: c.done, dismissed: c.closed };
    const items = await listCancellations({ status });
    return <>
      <h1 className={accountHeading}>{t.nav.cancellations}</h1>{line}
      <p className="text-muted">{c.promise}</p>
      <Filters label={t.codes.status} items={FILTERS.map((f) => ({ label: names[f], href: `/admin/cancellations?status=${f}`, current: f === status }))} />
      {items.length ? <AdminList close={t.panel.close} rows={items.map((item) => ({
        id: item.id, first: item.email, second: `${c.contracts[item.contract]} · ${formatWhen(item.submittedAt)}`,
        right: item.quote ? price(item.quote.refund, item.quote.currency) : undefined, href: `/admin/cancellations?id=${item.id}`,
      }))} /> : <p className="text-muted">{status === "open" ? c.allDone : c.empty}</p>}
    </>;
  }}</AdminPage>;
}

async function Details({ item, t, notice }: { item: Cancellation; t: AdminMessages; notice: React.ReactNode }) {
  const c = t.cancellations;
  const waiting = item.kind === "request" && item.status === "open";
  const contracts = waiting ? await contractsForRequest(item) : [];
  const due = new Date(Date.parse(item.submittedAt) + 14 * 86_400_000).toISOString();
  return <article data-testid={`admin-cancellation-${item.id}`} data-status={item.status} className="flex min-w-0 flex-col gap-5">
    <Link className={quietLinkClass} href={`/admin/cancellations?status=${item.status}`}>← {c.back}</Link>
    <h1 className={accountHeading}>{c.contracts[item.contract]}</h1>
    {notice}
    <Facts facts={[
      { label: c.kind, value: c.kinds[item.kind] },
      { label: c.name, value: item.name },
      { label: c.email, value: item.email, testId: "admin-cancel-email" },
      ...(item.receiptNumber ? [{ label: c.receipt, value: item.receiptNumber }] : []),
      { label: c.sent, value: formatWhen(item.submittedAt) },
      ...(waiting ? [{ label: c.refundBy, value: formatWhen(due) }] : []),
      ...(item.quote ? [{ label: c.amount, value: price(item.quote.refund, item.quote.currency), testId: "admin-cancel-amount" }] : []),
      ...(item.quote && item.refunded !== null ? [{ label: c.returned, value: price(item.refunded, item.quote.currency), testId: "admin-cancel-returned" }] : []),
      ...(item.endsAt ? [{ label: c.ends, value: formatWhen(item.endsAt) }] : []),
      { label: c.confirmation, value: item.emailSentAt ? formatWhen(item.emailSentAt) : c.notSent },
      ...(item.handledAt ? [{ label: c.answered, value: formatWhen(item.handledAt) }] : []),
      ...(item.requestId ? [{ label: c.fromRequest, value: <Link href={`/admin/cancellations?id=${item.requestId}`}>{formatWhen(item.submittedAt)}</Link> }] : []),
      ...(item.note ? [{ label: c.note, value: item.note }] : []),
    ]} />
    {item.status === "open" && !waiting && <p className="text-alert">{c.finishing}</p>}
    {waiting && <section className="flex flex-col gap-5">
      <h2 className="text-lg font-semibold">{c.found}</h2>
      {contracts.length === 0 && <p className="text-muted">{c.foundNone}</p>}
      {contracts.map(({ ref, contract, startedAt, offer, canEnd }) => {
        const target = "orderId" in ref ? ref.orderId : ref.subscriptionId;
        const amount = offer ? price(offer.quote.refund, offer.quote.currency) : "";
        return <div key={target} data-testid="admin-cancel-contract" className="flex flex-col gap-3 border-t border-line pt-4">
          <div><p className="font-semibold">{c.contracts[contract]}</p>
            <p className="text-[15px] text-muted">{format(c.started, { date: startedAt ? formatDate("en", startedAt) : "—" })}</p>
            <p className="text-[15px] text-muted">{offer ? format(c.used, { paid: price(offer.quote.paid, offer.quote.currency), used: offer.quote.used, codes: offer.quote.codes }) : c.nothingBack}</p></div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            {offer && <Answer danger testId="admin-cancel-refund" label={format(c.refund, { amount })} title={format(c.refundTitle, { amount })} help={c.refundHelp} close={t.panel.close}
              fields={{ id: item.id, do: "refund", type: contract === "pack" ? "pack" : "plan", target, refund: String(offer.quote.refund) }} />}
            {canEnd && <Answer testId="admin-cancel-end" label={c.end} title={c.end} help={c.endHelp} close={t.panel.close} fields={{ id: item.id, do: "end" }} />}
          </div>
        </div>;
      })}
      <div className="border-t border-line pt-4"><Answer testId="admin-cancel-close" label={c.close} title={c.closeTitle} help={c.closeHelp} noteLabel={c.closeNote} close={t.panel.close} fields={{ id: item.id, do: "close" }} /></div>
    </section>}
  </article>;
}
