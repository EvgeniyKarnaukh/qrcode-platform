import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import emailCatalog from "@/messages/emails";
import receiptCatalog from "@/messages/receipts";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getReceiptForUser } from "@/modules/billing/server";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { PrintButton } from "../print-button";
import { ReceiptView } from "../receipt-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(receiptCatalog);
  return { title: t.listMetaTitle, robots: { index: false } };
}

export default async function ReceiptPage({ params }: PageProps<"/[lang]/dashboard/receipts/[orderId]">) {
  const [t, to] = await Promise.all([getMessages(receiptCatalog), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground print:bg-white">
      <div className="print:hidden">
        <SiteHeader>
          <Link href={to("/dashboard/receipts")} className={navLinkClass}>
            {t.backToList}
          </Link>
        </SiteHeader>
      </div>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-6 py-12 print:max-w-none print:p-0">
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
          <Receipt params={params} />
        </Suspense>
      </main>
      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}

async function Receipt({ params }: { params: PageProps<"/[lang]/dashboard/receipts/[orderId]">["params"] }) {
  const { orderId } = await params;
  const [t, emailMessages, locale, to] = await Promise.all([
    getMessages(receiptCatalog),
    getMessages(emailCatalog),
    getLocale(),
    getHref(),
  ]);
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/receipts/${orderId}`))}`);
  const receipt = await getReceiptForUser(orderId, user.id);
  if (!receipt) return <p className="text-muted">{t.notFound}</p>;
  return (
    <>
      <div className="flex justify-end print:hidden">
        <PrintButton label={t.print} />
      </div>
      <ReceiptView receipt={receipt} locale={locale} m={emailMessages.receipt} t={t} />
    </>
  );
}
