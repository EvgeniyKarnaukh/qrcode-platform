import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { Suspense } from "react";
import { purchaseValueFor } from "@/app/_components/consent/purchase-value";
import { PurchaseConversion } from "@/app/_components/consent/conversion";
import { getCurrentUser } from "@/modules/auth/server";
import { creditBalance, fulfillCheckoutSession, sendPurchaseConfirmation } from "@/modules/billing/server";
import { format, formatParts, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PacksMessages } from "@/messages/packs";
import { buttonPrimary, buttonSecondary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { requestOrigin } from "@/app/_lib/origin";
import { site } from "@/app/_lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return { title: format(t.meta.doneTitle, { brand: site.brandName }), robots: { index: false } };
}

export default async function PackDonePage({ searchParams }: PageProps<"/[lang]/packs/done">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] px-6 py-14">
        <Suspense fallback={<p className="text-muted">{t.done.confirming}</p>}>
          <Result searchParams={searchParams} t={t.done} locale={locale} to={to} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Result({
  searchParams,
  t,
  locale,
  to,
}: {
  searchParams: PageProps<"/[lang]/packs/done">["searchParams"];
  t: PacksMessages["done"];
  locale: Locale;
  to: (path: string) => string;
}) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : "";
  const result = sessionId ? await fulfillCheckoutSession(sessionId) : { state: "not-found" as const };
  if (result.state === "paid" || result.state === "paid-pack") {
    // Fallback for the webhook (previews have none): sends the confirmation once, after the page is out.
    const origin = await requestOrigin();
    after(() =>
      sendPurchaseConfirmation(sessionId, origin).catch((error) => console.error("[email] purchase email failed", error)),
    );
  }

  if (result.state === "processing") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-semibold">{t.processingTitle}</h1>
        <p className="text-muted">{t.processingBody}</p>
        <Link href={`${to("/packs/done")}?session_id=${encodeURIComponent(sessionId)}`} className={buttonSecondary}>
          {t.checkAgain}
        </Link>
      </div>
    );
  }

  if (result.state !== "paid-pack") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-semibold">{t.notFoundTitle}</h1>
        <p className="text-muted">{t.notFoundBody}</p>
        <Link href={`${to("/login")}?next=${encodeURIComponent(to("/dashboard/bulk"))}`} className={buttonPrimary}>
          {t.signIn}
        </Link>
      </div>
    );
  }

  const value = await purchaseValueFor(result.userId, result.credits === 10 ? "pack_10" : "pack_50");
  const user = await getCurrentUser();
  const signedInAsBuyer = user?.id === result.userId;
  const balance = signedInAsBuyer ? await creditBalance(result.userId) : null;
  return (
    <div className="flex flex-col gap-6">
      {value !== null && <PurchaseConversion sessionId={sessionId} value={value} />}
      <p className="w-fit rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">{t.paid}</p>
      <h1 className="font-display text-4xl font-semibold">{format(t.title, { count: result.credits })}</h1>
      <p className="text-ink-soft">{t.body}</p>
      {balance !== null ? <p className="text-ink-soft">{plural(locale, balance, t.balance)}</p> : null}
      {signedInAsBuyer ? (
        <Link href={to("/dashboard/bulk")} className={buttonPrimary}>
          {t.makeCodes}
        </Link>
      ) : (
        <>
          <p className="text-[15px] text-ink-soft">
            {formatParts(t.otherEmail, { email: <strong key="email">{result.email}</strong> })}
          </p>
          <Link
            href={`${to("/login")}?email=${encodeURIComponent(result.email)}&next=${encodeURIComponent(to("/dashboard/bulk"))}`}
            className={buttonPrimary}
          >
            {t.signInAndMake}
          </Link>
        </>
      )}
    </div>
  );
}
