import { accountPrimary } from "@/app/_components/chrome-classes";
import type { EmailMessages } from "@/messages/emails";
import type { ReceiptMessages } from "@/messages/receipts";
import type { LinkPurchase } from "@/modules/billing/server";
import { fill, formatMoney, formatReceiptDate, itemLabel } from "@/modules/notifications";

/** Link is the seller; its invoice is the only invoice we link to. */
export function LinkReceiptView({ purchase, invoiceUrl, locale, m, t }: {
  purchase: LinkPurchase; invoiceUrl: string | null; locale: string; m: EmailMessages["receipt"]; t: ReceiptMessages;
}) {
  const amount = formatMoney(purchase.total,purchase.currency,locale);
  return <article data-testid="link-receipt" className="flex flex-col gap-5 print:hidden">
    <header><h1 className="font-display text-[48px] font-semibold leading-none tracking-tight [overflow-wrap:anywhere] sm:text-[56px]"><span data-testid="receipt-amount">{amount}</span><span className="sr-only"> {m.linkTitle}</span></h1>
      <p className="mt-2 text-muted">{fill(t.paidOn,{date:formatReceiptDate(purchase.paidAt,locale)})}</p>
    </header>
    {purchase.status !== "paid" && <p className="font-medium text-alert">{purchase.status === "refunded" ? t.statusRefunded : t.statusDisputed}</p>}
    <dl className="flex justify-between gap-3 border-y border-line py-3"><dt>{itemLabel(purchase.codes,m)}</dt><dd className="shrink-0 font-semibold tabular-nums">{amount}</dd></dl>
    <p>{m.linkNote}</p>
    {invoiceUrl ? <a href={invoiceUrl} target="_blank" rel="noopener" data-testid="link-invoice" className={`${accountPrimary} min-h-14 sm:self-start`}>{t.openInvoice}</a>
      : <p data-testid="link-invoice-missing" className="text-muted">{t.linkMissing}</p>}
    <p className="text-[15px] text-muted">{m.linkRefund}</p>
  </article>;
}
