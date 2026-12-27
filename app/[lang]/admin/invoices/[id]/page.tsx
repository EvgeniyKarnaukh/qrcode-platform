import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountHeading, quietLinkClass } from "@/app/_components/chrome-classes";
import { InvoiceControls } from "./invoice-controls";
import { getUserEmails } from "@/modules/auth/server";
import { dublinDate } from "@/modules/billing";
import { getInvoice, invoiceBankDetails } from "@/modules/billing/server";
import { format, formatPrice } from "@/modules/i18n";
import { getMessages } from "@/modules/i18n/server";
import invoiceMessages from "@/messages/admin-invoices";
import { AdminPage, formatWhen } from "../../_lib/frame";
import { InvoiceNotice } from "../notice";
import { InvoiceDocument } from "./invoice-document";

export function generateMetadata() {
  return seoMetadata("/admin/invoices/[id]");
}

export default function AdminInvoicePage({ params, searchParams }: PageProps<"/[lang]/admin/invoices/[id]">) {
  return (
    <AdminPage section="invoices">
      {async ({ t: admin }) => {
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
            <Link href="/admin/invoices" className={quietLinkClass + " print:hidden"}>← {d.back}</Link>
            <h1 className={accountHeading + " print:hidden"}>{invoice.number}</h1>
            <p className={`font-semibold print:hidden ${invoice.status === "paid" ? "text-evergreen" : invoice.status === "overdue" ? "text-alert" : "text-ink"}`} data-testid="invoice-status">{t.statuses[invoice.status]}</p>
            <InvoiceNotice value={sp.notice} t={t.notices} />
            {!printable && <p role="alert" className="rounded-control bg-alert-soft px-4 py-3 font-medium text-alert print:hidden">{t.bankMissing}</p>}
            <InvoiceControls key={`${id}:${String(sp.notice)}:${invoice.status}`} id={id} number={invoice.number} waiting={waiting} paid={invoice.status === "paid"} printable={printable} emailMissing={Boolean(paid && !paid.emailSentAt)} refundNote={refunded?.note} today={today} payHelp={format(d.payHelp, { total: formatPrice("en", invoice.total, invoice.currency.toUpperCase()), count: invoice.codes, email: invoice.buyer.email })} t={d} close={admin.panel.close} />
            <dl className="grid min-w-0 grid-cols-2 gap-3 text-[15px] text-muted [overflow-wrap:anywhere] print:hidden">
              <div><dt>{t.columns.customer}</dt><dd data-testid="admin-invoice-email" className="[overflow-wrap:anywhere]">{invoice.buyer.email}</dd></div>
              <div><dt>{t.columns.codes}</dt><dd>{invoice.codes}</dd></div>
              <div><dt>{t.columns.amount}</dt><dd>{formatPrice("en", invoice.total, invoice.currency.toUpperCase())}</dd></div>
              <div><dt>{t.columns.due}</dt><dd>{invoice.dueOn}</dd></div>
            </dl>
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
                    className="flex min-h-11 items-center border-b-2 border-transparent px-3 text-muted no-underline aria-[current=page]:border-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
                  >
                    {tab.label}
                  </Link>
                ))}
              </nav>
            ) : null}
            <div className="min-w-0 overflow-x-auto print:overflow-visible"><InvoiceDocument
              invoice={invoice}
              bank={bank}
              t={t.document}
              creditNote={creditNote && showCreditNote ? { note: creditNote, t: t.creditNote } : undefined}
            /></div>
            <section className="flex flex-col gap-2 print:hidden">
              <h2 className="text-lg font-semibold">{d.history}</h2>
              <ul className="border-t border-line text-[15px] [&>li]:border-b [&>li]:border-line [&>li]:py-3.5 [&>li]:[overflow-wrap:anywhere]" data-testid="invoice-history">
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
