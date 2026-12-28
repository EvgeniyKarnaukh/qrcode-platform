import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import emailCatalog from "@/messages/emails";
import pricingCatalog from "@/messages/pricing";
import receiptCatalog from "@/messages/receipts";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getReceiptForUser } from "@/modules/billing/server";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { Icon } from "@/app/_components/icon";
import { ReceiptScreen } from "../receipt-screen";
import { LinkReceiptView } from "../link-receipt-view";
import { PlanReceiptView } from "../plan-receipt-view";
import { PackCancellation } from "../pack-cancellation";
import { ReceiptView } from "../receipt-view";

export function generateMetadata() {
  return seoMetadata("/dashboard/receipts/[orderId]");
}

export default async function ReceiptPage({ params }: PageProps<"/[lang]/dashboard/receipts/[orderId]">) {
  const [t, to] = await Promise.all([getMessages(receiptCatalog), getHref()]);
  const back = { text: t.listTitle, href: to("/dashboard/receipts") };
  return <div className="flex flex-col bg-white"><div className="flex min-h-dvh flex-col print:min-h-0">
    <div className="print:hidden"><AccountHeader parent={back} /></div>
    <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16 print:max-w-none print:p-0">
      <Link href={back.href} className="mb-4 hidden min-h-11 items-center gap-1 font-medium text-muted no-underline sm:inline-flex print:hidden"><Icon name="chevron-left" />{back.text}</Link>
      <Suspense fallback={<p className="text-muted">{t.loading}</p>}><Receipt params={params} /></Suspense>
    </main>
    <Landscape />
  </div><div className="print:hidden"><SiteFooter languages /></div></div>;
}

async function Receipt({ params }: { params: PageProps<"/[lang]/dashboard/receipts/[orderId]">["params"] }) {
  const { orderId } = await params;
  const [t, emailMessages, locale, to] = await Promise.all([
    getMessages(receiptCatalog), getMessages(emailCatalog), getLocale(), getHref(),
  ]);
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/receipts/${orderId}`))}`);
  const found = await getReceiptForUser(orderId, user.id);
  if (!found) return <p data-testid="receipt-not-found" className="text-muted">{t.notFound}</p>;
  if ("plan" in found) return <PlanReceiptView payment={found.plan} invoiceUrl={found.invoiceUrl} seller={found.seller} locale={locale} m={emailMessages.receipt} t={t} pricing={await getMessages(pricingCatalog)} />;
  if ("link" in found) return <>
    <LinkReceiptView purchase={found.link} invoiceUrl={found.invoiceUrl} locale={locale} m={emailMessages.receipt} t={t} />
    <PackCancellation orderId={orderId} userId={user.id} />
  </>;
  return <>
    <ReceiptScreen receipt={found.receipt} locale={locale} m={emailMessages.receipt} t={t} />
    <PackCancellation orderId={orderId} userId={user.id} />
    <div data-testid="receipt-print" className="hidden print:block"><ReceiptView receipt={found.receipt} locale={locale} m={emailMessages.receipt} t={t} /></div>
  </>;
}
