import type { AdminInvoiceMessages } from "@/messages/admin-invoices";
import { namesAccount, SELLER } from "@/modules/billing";
import type { BankInvoice } from "@/modules/billing/server";
import { format } from "@/modules/i18n";
import { countryName, formatMoney, formatReceiptDate } from "@/modules/notifications";

/** The invoice the customer gets, or its credit note, as a printable page. English only for now. */
export function InvoiceDocument({
  invoice,
  bank,
  t,
  creditNote,
}: {
  invoice: BankInvoice;
  bank: string[];
  t: AdminInvoiceMessages["document"];
  /** Prints the credit note that takes this invoice back instead of the invoice itself. */
  creditNote?: { note: NonNullable<BankInvoice["creditNote"]>; t: AdminInvoiceMessages["creditNote"] };
}) {
  const { buyer } = invoice;
  const money = (cents: number) => formatMoney(cents, invoice.currency, "en");
  // A tender price per code can have fractions of a cent, so the unit price keeps up to four decimals.
  const unitPrice = new Intl.NumberFormat("en", { style: "currency", currency: invoice.currency.toUpperCase(), maximumFractionDigits: 4 }).format(
    invoice.net / 100 / invoice.codes,
  );
  const codes = invoice.codes.toLocaleString("en");
  const canceled = !creditNote && invoice.status === "canceled";
  const warning = canceled ? t.canceled : invoice.livemode ? null : creditNote ? creditNote.t.test : t.test;
  const waiting = invoice.status === "open" || invoice.status === "overdue";
  const facts = [
    ...(creditNote
      ? [
          [creditNote.t.number, creditNote.note.number],
          [t.issued, formatReceiptDate(creditNote.note.issuedAt, "en")],
          [creditNote.t.forInvoice, invoice.number],
          [creditNote.t.invoiceDate, formatReceiptDate(invoice.issuedAt, "en")],
        ]
      : [
          [t.number, invoice.number],
          [t.issued, formatReceiptDate(invoice.issuedAt, "en")],
          [t.due, formatReceiptDate(`${invoice.dueOn}T12:00:00Z`, "en")],
        ]),
    ...(buyer.reference ? [[t.reference, buyer.reference]] : []),
  ];
  const buyerLines = [buyer.name, ...buyer.address, countryName(buyer.country, "en"), buyer.email, buyer.taxId ? format(t.vatNumber, { number: buyer.taxId }) : null];
  const sellerLines = [SELLER.name, ...SELLER.address, format(t.vatNumber, { number: SELLER.vatNumber }), format(t.companyLine, { cro: SELLER.croNumber })];

  return (
    <article
      data-testid={creditNote ? "credit-note-document" : "invoice-document"}
      data-status={invoice.status}
      className="flex w-full max-w-[860px] flex-col gap-8 rounded-card border border-line bg-surface p-6 sm:p-10 print:max-w-none print:border-0 print:p-0"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold">{creditNote ? creditNote.t.title : t.title}</h2>
        {!creditNote && invoice.status === "paid" ? <p className="rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">{t.paid}</p> : null}
      </header>
      {warning ? (
        <p className="rounded-control bg-alert-soft px-4 py-2 text-sm font-semibold text-alert">{warning}</p>
      ) : null}
      <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="grid gap-6 sm:grid-cols-2 print:grid-cols-2">
        <Party label={t.seller} lines={sellerLines} />
        <Party label={t.buyer} lines={buyerLines} />
      </dl>
      {/* On a phone the table scrolls inside its frame, so the keyboard must reach it. */}
      <div className="overflow-x-auto" role="region" aria-label={t.item} tabIndex={0}>
        <table className="w-full border-collapse text-[15px] [&_td]:py-2 [&_td:not(:first-child)]:pl-4 [&_td:not(:first-child)]:text-right [&_td:not(:first-child)]:tabular-nums [&_th]:py-2 [&_th]:font-medium [&_th:not(:first-child)]:pl-4 [&_th:not(:first-child)]:text-right">
          <thead>
            <tr className="border-b border-line text-left text-sm text-muted">
              <th>{t.item}</th>
              <th>{t.quantity}</th>
              <th>{t.unitPrice}</th>
              <th>{creditNote ? creditNote.t.amount : t.amount}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t.itemName}</td>
              <td>{codes}</td>
              <td>{unitPrice}</td>
              <td>{money(invoice.net)}</td>
            </tr>
            <tr className="border-t border-line">
              <td colSpan={3}>{t.net}</td>
              <td>{money(invoice.net)}</td>
            </tr>
            <tr>
              <td colSpan={3}>{format(t.vat, { rate: invoice.vatRatePercent })}</td>
              <td>{money(invoice.vat)}</td>
            </tr>
            <tr className="border-t border-line font-semibold">
              <td colSpan={3}>{creditNote ? creditNote.t.total : t.total}</td>
              <td data-testid="invoice-document-total">{money(invoice.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {waiting ? (
        <section className="flex flex-col gap-1 rounded-control border border-line p-5" data-testid="invoice-bank">
          <h3 className="mb-1 font-semibold">{t.payTitle}</h3>
          {namesAccount(bank) ? null : <p>{format(t.accountName, { name: SELLER.name })}</p>}
          {bank.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="font-semibold">{format(t.payReference, { number: invoice.number })}</p>
        </section>
      ) : null}
      <footer className="flex flex-col gap-1 text-sm text-muted">
        {waiting ? <p>{format(t.delivery, { count: codes, email: buyer.email })}</p> : null}
        {creditNote ? <p className="text-base text-ink">{format(creditNote.t.reason, { reason: creditNote.note.reason })}</p> : null}
        <p>{format(t.terms, { url: `${SELLER.website}/terms` })}</p>
      </footer>
    </article>
  );
}

function Party({ label, lines }: { label: string; lines: (string | null)[] }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 leading-relaxed break-words">
        {lines.filter(Boolean).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </dd>
    </div>
  );
}
