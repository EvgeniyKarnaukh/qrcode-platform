import Link from "next/link";
import cancelCopy from "@/messages/cancel";
import { packCancellationFor } from "@/modules/billing/server";
import { format, formatDate, plural } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { formatMoney, formatReceiptDate } from "@/modules/notifications";
import { accountQuiet } from "@/app/_components/chrome-classes";

/** On the receipt of a pack: the button to cancel it for 14 days, then what was returned. */
export async function PackCancellation({ orderId, userId }: { orderId: string; userId: string }) {
  const [t, locale, to, { offer, cancelled }] = await Promise.all([
    getMessages(cancelCopy), getLocale(), getHref(), packCancellationFor(orderId, userId),
  ]);
  const money = locale === "en" ? "en-IE" : locale;
  if (cancelled?.quote) return <p data-testid="pack-cancelled" className="mt-6 text-muted print:hidden">
    {format(t.pack.cancelled, { date: formatReceiptDate(cancelled.submittedAt, money), amount: formatMoney(cancelled.quote.refund, cancelled.quote.currency, money) })}
  </p>;
  if (!offer) return null;
  return <div className="mt-8 flex flex-col gap-2.5 sm:items-start print:hidden">
    <p className="text-muted">{plural(locale, offer.quote.codes - offer.quote.used, t.pack.offer, { date: formatDate(locale, offer.lastDay) })}</p>
    <Link href={to(`/dashboard/receipts/${orderId}/cancel`)} data-testid="cancel-contract" className={`${accountQuiet} min-h-14`}>{t.cancelHere}</Link>
  </div>;
}
