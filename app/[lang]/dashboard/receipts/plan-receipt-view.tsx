import { accountPrimary } from "@/app/_components/chrome-classes";
import type { EmailMessages } from "@/messages/emails";
import type { PricingMessages } from "@/messages/pricing";
import type { ReceiptMessages } from "@/messages/receipts";
import type { PlanPayment, ReceiptForUser } from "@/modules/billing/server";
import { format } from "@/modules/i18n";
import { fill, formatMoney, formatReceiptDate } from "@/modules/notifications";

/** One plan payment. The invoice is Stripe's page; who sold it is said only when Stripe told us. */
export function PlanReceiptView({ payment, invoiceUrl, seller, locale, m, t, pricing }: {
  payment: PlanPayment; invoiceUrl: string | null; seller: Extract<ReceiptForUser, { plan: PlanPayment }>["seller"];
  locale: string; m: EmailMessages["receipt"]; t: ReceiptMessages; pricing: PricingMessages;
}) {
  const amount = formatMoney(payment.total, payment.currency, locale);
  const link = seller === "link";
  return <article data-testid="plan-receipt" data-seller={seller ?? "unknown"} className="flex flex-col gap-5">
    <header><h1 className="font-display text-[48px] font-semibold leading-none tracking-tight [overflow-wrap:anywhere] sm:text-[56px]"><span data-testid="receipt-amount">{amount}</span><span className="sr-only"> {link ? m.linkTitle : t.nav}</span></h1>
      <p className="mt-2 text-muted">{fill(t.paidOn, { date: formatReceiptDate(payment.paidAt, locale) })}</p>
    </header>
    {payment.status !== "paid" && <p className="font-medium text-alert">{payment.status === "refunded" ? t.statusRefunded : t.statusDisputed}</p>}
    <dl className="flex justify-between gap-3 border-y border-line py-3">
      <dt>{format(pricing.subscription.planName, { plan: pricing.subs[payment.plan].name })}<span className="block text-[15px] text-muted">{pricing.subscription.periods[payment.period]}</span></dt>
      <dd className="shrink-0 font-semibold tabular-nums">{amount}</dd>
    </dl>
    {link && <p>{m.linkNote}</p>}
    {invoiceUrl ? <a href={invoiceUrl} target="_blank" rel="noopener" data-testid="plan-invoice" className={`${accountPrimary} min-h-14 sm:self-start`}>{link ? t.openInvoice : t.openPlanInvoice}</a>
      : <p data-testid="plan-invoice-missing" className="text-muted">{t.planInvoiceMissing}</p>}
    {link && <p className="text-[15px] text-muted">{m.linkRefund}</p>}
  </article>;
}
