import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import emailCatalog from "@/messages/emails";
import receiptCatalog from "@/messages/receipts";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { listReceiptsForUser } from "@/modules/billing/server";
import { formatMoney, formatReceiptDate, itemLabel, receiptItemLabel } from "@/modules/notifications";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";

export function generateMetadata() {
  return seoMetadata("/dashboard/receipts");
}

export default async function ReceiptsPage() {
  const [t, to] = await Promise.all([getMessages(receiptCatalog), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={`${quietLinkClass} px-2`}><Icon name="chevron-right" className="rotate-180" />
          {t.backToCodes}
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12">
        <h1 className="font-display text-4xl font-semibold">{t.listTitle}</h1>
        <p className="text-ink-soft">{t.listIntro}</p>
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
          <List />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function List() {
  const [t, emailMessages, locale, to] = await Promise.all([
    getMessages(receiptCatalog),
    getMessages(emailCatalog),
    getLocale(),
    getHref(),
  ]);
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/receipts"))}`);
  const receipts = await listReceiptsForUser(user.id);
  if (receipts.length === 0) return <p className="text-muted">{t.empty}</p>;
  return (
    <ul className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
      {receipts.map((entry) => {
        const { orderId } = entry;
        const row =
          "link" in entry
            ? { ...entry.link, number: "Link", label: itemLabel(entry.link.codes, emailMessages.receipt) }
            : { ...entry.receipt, label: receiptItemLabel(entry.receipt, emailMessages.receipt) };
        return (
        <li key={orderId} data-testid="receipt-row" data-seller={"link" in entry ? "link" : "axion"} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
          <div className="flex flex-col">
            <span className="font-medium">{row.label}</span>
            <span className="text-sm text-muted">
              <span className="font-mono">{row.number}</span> · {formatReceiptDate(row.paidAt, locale)}
              {row.status === "refunded" ? ` · ${t.statusRefunded}` : null}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="tabular-nums">{formatMoney(row.total, row.currency, locale)}</span>
            <Link href={to(`/dashboard/receipts/${orderId}`)} className={quietLinkClass}>
              {t.open}<Icon name="chevron-right" />
            </Link>
          </div>
        </li>
        );
      })}
    </ul>
  );
}
