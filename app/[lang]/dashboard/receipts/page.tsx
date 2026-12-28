import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import dashCopy from "@/messages/dashboard";
import { format, plural } from "@/modules/i18n";
import pricingCopy from "@/messages/pricing";
import receiptCatalog from "@/messages/receipts";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { listReceiptsForUser } from "@/modules/billing/server";
import { formatMoney, formatReceiptDate } from "@/modules/notifications";
import { SiteFooter } from "@/app/_components/site-chrome";

import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { accountHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";

export function generateMetadata() {
  return seoMetadata("/dashboard/receipts");
}

export default async function ReceiptsPage() {
  const t = await getMessages(receiptCatalog);
  return <div className="flex flex-col bg-white"><div className="flex min-h-dvh flex-col">
    <AccountHeader />
    <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
      <h1 className={accountHeading}>{t.listTitle}</h1>
      <Suspense fallback={<p className="mt-5 text-muted">{t.loading}</p>}><List /></Suspense>
    </main>
    <Landscape />
  </div><SiteFooter languages /></div>;
}

async function List() {
  const [t, dash, pricing, locale, to] = await Promise.all([
    getMessages(receiptCatalog),
    getMessages(dashCopy),
    getMessages(pricingCopy),
    getLocale(),
    getHref(),
  ]);
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/receipts"))}`);
  const receipts = await listReceiptsForUser(user.id);
  if (receipts.length === 0) return <p className="mt-5 text-muted">{t.empty}</p>;
  return <ul className="mt-6 divide-y divide-line border-y border-line">
    {receipts.map(entry => {
      const row = "plan" in entry ? entry.plan : "link" in entry ? entry.link : entry.receipt;
      const name = "plan" in entry ? format(pricing.subscription.planName, { plan: pricing.subs[entry.plan.plan].name })
        : plural(locale, "link" in entry ? entry.link.codes : entry.receipt.lines.reduce((sum, line) => sum + line.codes, 0), dash.codeCount);
      return <li key={entry.orderId} data-testid="receipt-row" data-seller={"plan" in entry ? undefined : "link" in entry ? "link" : "axion"} data-plan={"plan" in entry ? entry.plan.plan : undefined}>
        <Link data-testid="receipt-open" href={to(`/dashboard/receipts/${entry.orderId}`)} className="flex min-h-16 items-center justify-between gap-3 py-3 no-underline">
          <span className="min-w-0 [overflow-wrap:anywhere]"><span className="block font-medium">{name}</span>
            <span className="block text-[15px] text-muted">{formatReceiptDate(row.paidAt, locale)}{"link" in entry && " · Link"}{"plan" in entry && ` · ${pricing.subscription.periods[entry.plan.period]}`}
              {row.status !== "paid" && <span className="text-alert"> · {row.status === "refunded" ? t.statusRefunded : t.statusDisputed}</span>}
            </span>
          </span><span className="flex min-w-0 shrink-0 items-center gap-2 font-medium tabular-nums">{formatMoney(row.total,row.currency,locale)}<Icon name="chevron-right" className="text-muted" /></span>
        </Link>
      </li>;
    })}
  </ul>;
}
