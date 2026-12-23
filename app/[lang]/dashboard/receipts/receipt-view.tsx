import type { EmailMessages } from "@/messages/emails";
import type { ReceiptMessages } from "@/messages/receipts";
import { SELLER, type Receipt } from "@/modules/billing";
import { buyerLines, fill, formatReceiptDate, receiptDateRow, receiptRows } from "@/modules/notifications";

/** The receipt as a printable document. Same numbers and wording as the email. */
export function ReceiptView({
  receipt,
  locale,
  m,
  t,
}: {
  receipt: Receipt;
  locale: string;
  m: EmailMessages["receipt"];
  t: ReceiptMessages;
}) {
  const date = formatReceiptDate(receipt.paidAt, locale);
  const issued = receiptDateRow(receipt, m, locale);
  const money = receiptRows(receipt, m, locale);
  return (
    <article className="flex flex-col gap-8 rounded-card border border-line bg-surface p-5 sm:p-10 print:border-0 print:p-0">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">{m.title}</h1>
          <p className="mt-1 font-mono text-[15px] text-ink-soft">{receipt.number}</p>
        </div>
        {receipt.status !== "paid" ? (
          <p className="rounded-full bg-alert-soft px-3 py-1 text-sm font-semibold text-alert">
            {receipt.status === "refunded" ? t.statusRefunded : t.statusDisputed}
          </p>
        ) : null}
      </header>
      {receipt.livemode ? null : (
        <p className="rounded-control bg-alert-soft px-4 py-2 text-sm font-semibold text-alert">{t.testNotice}</p>
      )}
      <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-muted">{issued.label}</dt>
          <dd className="mt-1">{issued.value}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{m.sellerLabel}</dt>
          <dd className="mt-1 leading-relaxed">
            {SELLER.name}
            {SELLER.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <span className="block">VAT {SELLER.vatNumber}</span>
            <span className="block text-sm text-muted">{fill(t.companyLine, { cro: SELLER.croNumber })}</span>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{m.buyerLabel}</dt>
          <dd className="mt-1 leading-relaxed break-words">
            {buyerLines(receipt, m, locale).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </dd>
        </div>
      </dl>
      <table className="w-full border-collapse text-[15px]">
        <thead>
          <tr className="border-b border-line text-left text-sm text-muted">
            <th className="py-2 font-medium">{m.itemLabel}</th>
            <th className="py-2 text-right font-medium">{m.amountLabel}</th>
          </tr>
        </thead>
        <tbody>
          {money.map((row) => (
            <tr key={row.label} className={row.top ? "border-t border-line" : undefined}>
              <td className={`py-2 ${row.strong ? "font-semibold" : ""}`}>{row.label}</td>
              <td className={`py-2 text-right tabular-nums ${row.strong ? "font-semibold" : ""}`}>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted">{fill(m.paidNote, { date })}</p>
    </article>
  );
}
