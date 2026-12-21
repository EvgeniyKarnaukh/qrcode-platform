import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import emailCatalog from "@/messages/emails";
import receiptCatalog from "@/messages/receipts";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { listReceiptsForUser } from "@/modules/billing/server";
import { formatMoney, formatReceiptDate, receiptItemLabel } from "@/modules/notifications";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(receiptCatalog);
  return { title: t.listMetaTitle, robots: { index: false } };
}

export default async function ReceiptsPage() {
  const [t, to] = await Promise.all([getMessages(receiptCatalog), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {t.backToCodes}
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-6 py-12">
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
      {receipts.map(({ orderId, receipt }) => (
        <li key={orderId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex flex-col">
            <span className="font-medium">{receiptItemLabel(receipt, emailMessages.receipt)}</span>
            <span className="text-sm text-muted">
              <span className="font-mono">{receipt.number}</span> · {formatReceiptDate(receipt.paidAt, locale)}
              {receipt.status === "refunded" ? ` · ${t.statusRefunded}` : null}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="tabular-nums">{formatMoney(receipt.total, receipt.currency, locale)}</span>
            <Link href={to(`/dashboard/receipts/${orderId}`)} className={navLinkClass}>
              {t.open}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
