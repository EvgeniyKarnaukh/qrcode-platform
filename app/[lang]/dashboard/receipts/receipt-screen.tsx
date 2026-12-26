import type { EmailMessages } from "@/messages/emails";
import type { ReceiptMessages } from "@/messages/receipts";
import { SELLER, type Receipt } from "@/modules/billing";
import { buyerLines, fill, formatMoney, formatReceiptDate, receiptDateRow, receiptRows } from "@/modules/notifications";
import { PrintButton } from "./print-button";

/** The on-screen view uses the very same receipt helpers as the unchanged print document. */
export function ReceiptScreen({ receipt, locale, m, t }: {
  receipt: Receipt; locale: string; m: EmailMessages["receipt"]; t: ReceiptMessages;
}) {
  const issued = receiptDateRow(receipt, m, locale);
  const amount = formatMoney(receipt.total, receipt.currency, locale);
  return <article data-testid="receipt-screen" className="flex flex-col gap-6 print:hidden">
    <header>
      <h1 className="font-display text-[48px] font-semibold leading-none tracking-tight [overflow-wrap:anywhere] sm:text-[56px]">
        <span data-testid="receipt-amount">{amount}</span><span className="sr-only"> {m.title}</span>
      </h1>
      <p className="mt-2 text-muted">{fill(t.paidOn, { date: formatReceiptDate(receipt.paidAt, locale) })}</p>
    </header>
    {receipt.status !== "paid" && <p className="font-medium text-alert">{receipt.status === "refunded" ? t.statusRefunded : t.statusDisputed}</p>}
    {!receipt.livemode && <p className="rounded-[14px] bg-alert-soft p-4 text-alert">{t.testNotice}</p>}
    <dl className="divide-y divide-line border-y border-line">
      {receiptRows(receipt,m,locale).map((row, i) => <div key={i} className={`flex justify-between gap-3 py-3 ${row.strong ? "font-semibold" : ""}`}>
        <dt className="min-w-0 [overflow-wrap:anywhere]">{row.label}</dt><dd className="shrink-0 text-right tabular-nums" data-testid={row.strong ? "receipt-total" : undefined}>{row.value}</dd>
      </div>)}
    </dl>
    <dl className="grid gap-5 text-[15px] leading-[1.55] sm:grid-cols-3">
      <div className="min-w-0 [overflow-wrap:anywhere]"><dt className="text-sm text-muted">{m.title}</dt><dd data-testid="receipt-number">{receipt.number}</dd><dt className="mt-2 text-sm text-muted">{issued.label}</dt><dd>{issued.value}</dd></div>
      <div className="min-w-0 [overflow-wrap:anywhere]"><dt className="text-sm text-muted">{m.sellerLabel}</dt><dd>{SELLER.name}
        {SELLER.address.map(line => <span className="block" key={line}>{line}</span>)}
        <span className="block">VAT {SELLER.vatNumber}</span><span className="block">{fill(t.companyLine,{cro:SELLER.croNumber})}</span>
      </dd></div>
      <div className="min-w-0 [overflow-wrap:anywhere]"><dt className="text-sm text-muted">{m.buyerLabel}</dt><dd>{buyerLines(receipt,m,locale).map(line => <span className="block" key={line}>{line}</span>)}</dd></div>
    </dl>
    <PrintButton label={t.savePdf} />
  </article>;
}
