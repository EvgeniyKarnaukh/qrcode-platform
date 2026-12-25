import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import type { EmailMessages } from "@/messages/emails";
import type { ReceiptMessages } from "@/messages/receipts";
import type { LinkPurchase } from "@/modules/billing/server";
import { formatMoney, formatReceiptDate, itemLabel } from "@/modules/notifications";

/** A purchase sold by Link (ADR 0014): what was bought, and the way to Link's own invoice. */
export function LinkReceiptView({
  purchase,
  invoiceUrl,
  locale,
  m,
  t,
}: {
  purchase: LinkPurchase;
  invoiceUrl: string | null;
  locale: string;
  m: EmailMessages["receipt"];
  t: ReceiptMessages;
}) {
  return (
    <article data-testid="link-receipt" className="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 sm:p-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">{m.linkTitle}</h1>
        {purchase.status !== "paid" ? (
          <p className="rounded-full bg-alert-soft px-3 py-1 text-sm font-semibold text-alert">
            {purchase.status === "refunded" ? t.statusRefunded : t.statusDisputed}
          </p>
        ) : null}
      </header>
      <dl className="flex flex-wrap items-baseline justify-between gap-3 border-y border-line py-4">
        <dt>
          {itemLabel(purchase.codes, m)}
          <span className="block text-sm text-muted">{formatReceiptDate(purchase.paidAt, locale)}</span>
        </dt>
        <dd className="font-semibold tabular-nums">{formatMoney(purchase.total, purchase.currency, locale)}</dd>
      </dl>
      <p>{m.linkNote}</p>
      {invoiceUrl ? (
        <a href={invoiceUrl} target="_blank" rel="noopener" data-testid="link-invoice" className={`${quietLinkClass} self-start`}>
          <Icon name="print" />{t.print}
        </a>
      ) : (
        <p data-testid="link-invoice-missing" className="text-ink-soft">{t.linkMissing}</p>
      )}
      <p className="text-sm text-muted">{m.linkRefund}</p>
    </article>
  );
}
