import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/app/[lang]/dashboard/receipts/print-button";
import { getUserEmails } from "@/modules/auth/server";
import { dublinDate } from "@/modules/billing";
import { getInvoice, invoiceBankDetails } from "@/modules/billing/server";
import { format, formatPrice } from "@/modules/i18n";
import { getMessages } from "@/modules/i18n/server";
import invoiceMessages from "@/messages/admin-invoices";
import { AdminPage, cardClass, dangerButton, fieldClass, formatWhen, smallButton } from "../../_lib/frame";
import { cancelInvoiceAction, markPaidAction, refundInvoiceAction, sendReceiptAction } from "../actions";
import { InvoiceNotice } from "../notice";
import { InvoiceDocument } from "./invoice-document";

export function generateMetadata() {
  return seoMetadata("/admin/invoices/[id]");
}

export default function AdminInvoicePage({ params, searchParams }: PageProps<"/[lang]/admin/invoices/[id]">) {
  return (
    <AdminPage section="invoices">
      {async () => {
        const [{ id }, sp, t] = await Promise.all([params, searchParams, getMessages(invoiceMessages)]);
        if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
        const today = dublinDate(new Date());
        const invoice = await getInvoice(id, today);
        if (!invoice) notFound();
        const { paid, canceled, refunded } = invoice;
        const emails = await getUserEmails([invoice.createdBy, paid?.by, canceled?.by, refunded?.by].filter((v): v is string => Boolean(v)));
        const who = (userId: string | null) => (userId ? emails.get(userId) : null) ?? t.detail.unknown;
        const d = t.detail;
        const { creditNote } = invoice;
        const showCreditNote = creditNote !== null && sp.doc === "credit-note";
        const bank = invoiceBankDetails();
        const waiting = invoice.status === "open" || invoice.status === "overdue";
        // An unpaid invoice without bank details would be useless to the customer.
        const printable = !waiting || bank.length > 0;

        return (
          <>
            <Link href="/admin/invoices" className={`${quietLinkClass} print:hidden`}>
              <Icon name="chevron-right" className="rotate-180" />{d.back}
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <h1 className="font-mono text-3xl font-semibold">{invoice.number}</h1>
              <span className="rounded-full bg-surface px-3 py-1 font-medium" data-testid="invoice-status">
                {t.statuses[invoice.status]}
              </span>
            </div>
            <InvoiceNotice value={sp.notice} t={t.notices} />
            {printable ? (
              <div className="print:hidden">
                <PrintButton label={d.print} />
              </div>
            ) : (
              <p role="alert" className="rounded-control bg-alert-soft px-4 py-3 font-medium text-alert print:hidden">
                {t.bankMissing}
              </p>
            )}
            {paid && !paid.emailSentAt ? (
              <form action={sendReceiptAction} className={`${cardClass} flex flex-wrap items-center gap-3 print:hidden`}>
                <input type="hidden" name="id" value={id} />
                <span>{d.emailMissing}</span>
                <button type="submit" className={smallButton}>
                  {d.sendEmail}
                </button>
              </form>
            ) : null}
            {waiting ? (
              <div className="grid gap-4 md:grid-cols-2 print:hidden">
                <form action={markPaidAction} className={`${cardClass} flex flex-col gap-3`} data-testid="invoice-pay-form">
                  <h2 className="text-lg font-semibold">{d.payTitle}</h2>
                  <p className="text-sm text-muted">
                    {format(d.payHelp, {
                      total: formatPrice("en", invoice.total, invoice.currency.toUpperCase()),
                      count: invoice.codes,
                      email: invoice.buyer.email,
                    })}
                  </p>
                  <input type="hidden" name="id" value={id} />
                  <label className="flex flex-col gap-1 text-sm font-medium">
                    {d.receivedOn}
                    <input type="date" name="receivedOn" required max={today} defaultValue={today} className={fieldClass} />
                  </label>
                  <label className="flex flex-col gap-1 text-sm font-medium">
                    {d.bankReference}
                    <input name="bankReference" required maxLength={200} className={fieldClass} />
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="confirm" value="yes" required className="size-5" />
                    {d.confirm}
                  </label>
                  <button type="submit" className={`${smallButton} self-start`} data-testid="invoice-pay">
                    {d.pay}
                  </button>
                </form>
                <form action={cancelInvoiceAction} className={`${cardClass} flex flex-col gap-3`} data-testid="invoice-cancel-form">
                  <h2 className="text-lg font-semibold">{d.cancelTitle}</h2>
                  <p className="text-sm text-muted">{d.cancelHelp}</p>
                  <input type="hidden" name="id" value={id} />
                  <label className="flex flex-col gap-1 text-sm font-medium">
                    {d.cancelNote}
                    <input name="note" required maxLength={500} className={fieldClass} />
                  </label>
                  <button type="submit" className={`${dangerButton} self-start`}>
                    {d.cancel}
                  </button>
                </form>
              </div>
            ) : null}
            {invoice.status === "paid" ? (
              <details className={`${cardClass} group/row print:hidden`} data-testid="invoice-refund">
                <summary data-testid="invoice-refund-toggle" className={`${quietLinkClass} w-full list-none [&::-webkit-details-marker]:hidden`}><Icon name="archive" />{d.refundTitle}<Icon name="chevron-down" className="ms-auto group-open/row:rotate-180" /></summary>
                <form action={refundInvoiceAction} className="mt-3 flex flex-col gap-3">
                  <p className="text-sm text-muted">{d.refundHelp}</p>
                  <input type="hidden" name="id" value={id} />
                  <label className="flex flex-col gap-1 text-sm font-medium">
                    {d.refundNote}
                    <input name="note" required maxLength={500} className={fieldClass} />
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="confirm" value="yes" required className="size-5" />
                    {d.refundConfirm}
                  </label>
                  <button type="submit" className={`${dangerButton} self-start`}>
                    {d.refund}
                  </button>
                </form>
              </details>
            ) : null}
            {refunded ? (
              <form action={refundInvoiceAction} className={`${cardClass} flex flex-wrap items-center gap-3 print:hidden`}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="note" value={refunded.note} />
                <input type="hidden" name="confirm" value="yes" />
                <span className="text-sm text-muted">{d.refundAgain}</span>
                <button type="submit" className={smallButton}>
                  {d.refundRetry}
                </button>
              </form>
            ) : null}
            {creditNote ? (
              <nav className="flex gap-2 print:hidden">
                {[
                  { href: `/admin/invoices/${id}`, label: d.showInvoice, current: !showCreditNote },
                  { href: `/admin/invoices/${id}?doc=credit-note`, label: d.showCreditNote, current: showCreditNote },
                ].map((tab) => (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={tab.current ? "page" : undefined}
                    className={`${quietLinkClass} aria-[current=page]:font-semibold aria-[current=page]:underline`}
                  >
                    {tab.label}<Icon name="chevron-right" />
                  </Link>
                ))}
              </nav>
            ) : null}
            <InvoiceDocument
              invoice={invoice}
              bank={bank}
              t={t.document}
              creditNote={creditNote && showCreditNote ? { note: creditNote, t: t.creditNote } : undefined}
            />
            <section className={`${cardClass} flex flex-col gap-2 print:hidden`}>
              <h2 className="text-lg font-semibold">{d.history}</h2>
              <ul className="flex flex-col gap-1 text-[15px]" data-testid="invoice-history">
                <li>
                  {formatWhen(invoice.issuedAt)} · {format(d.issuedBy, { who: who(invoice.createdBy) })}
                </li>
                {paid ? (
                  <li>
                    {formatWhen(paid.at)} · {format(d.paidBy, { who: who(paid.by), date: paid.receivedOn, reference: paid.bankReference })}
                  </li>
                ) : null}
                {paid?.emailSentAt ? (
                  <li>
                    {formatWhen(paid.emailSentAt)} · {d.emailSent}
                  </li>
                ) : null}
                {refunded ? (
                  <li>
                    {formatWhen(refunded.at)} · {format(d.refundedBy, { who: who(refunded.by), note: refunded.note })}
                  </li>
                ) : null}
                {canceled ? (
                  <li>
                    {formatWhen(canceled.at)} · {format(d.canceledBy, { who: who(canceled.by), note: canceled.note })}
                  </li>
                ) : null}
                {creditNote ? (
                  <li>
                    {formatWhen(creditNote.issuedAt)} · {format(d.creditNoteIssued, { number: creditNote.number })}
                  </li>
                ) : null}
              </ul>
            </section>
          </>
        );
      }}
    </AdminPage>
  );
}
