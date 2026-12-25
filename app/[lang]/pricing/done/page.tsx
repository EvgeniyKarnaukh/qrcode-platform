import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import { HappyTurtle } from "@/app/_components/turtle";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { fulfillSubscriptionCheckout } from "@/modules/billing/server";
import { formatDate, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PricingMessages } from "@/messages/pricing";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { subscriptionDateKey, subscriptionStatusLabel } from "../plans";

export function generateMetadata() {
  return seoMetadata("/pricing/done");
}

export default async function SubscriptionDonePage({ searchParams }: PageProps<"/[lang]/pricing/done">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] px-4 sm:px-6 py-9 sm:py-14">
        <Suspense fallback={<p role="status" className="text-muted">{t.done.confirming}</p>}>
          <Result searchParams={searchParams} t={t} locale={locale} to={to} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Result({ searchParams, t, locale, to }: {
  searchParams: PageProps<"/[lang]/pricing/done">["searchParams"];
  t: PricingMessages;
  locale: Locale;
  to: (path: string) => string;
}) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" && session_id.length <= 255 && /^cs_[a-zA-Z0-9_]+$/.test(session_id) ? session_id : null;
  let sub = null;
  if (sessionId) {
    // Outside the try: during prerender connection() rejects on purpose, and that must not be logged as a failed confirmation.
    await connection();
    try {
      sub = await fulfillSubscriptionCheckout(sessionId);
    } catch (error) {
      // A temporary Stripe or database problem must not imply that payment failed.
      console.error("[pricing] subscription confirmation failed", error);
    }
  }
  if (!sub || sub.status === "incomplete") {
    return (
      <div className="flex flex-col gap-4" data-testid="subscription-processing">
        <h1 className="font-display text-4xl font-semibold">{t.done.processingTitle}</h1>
        <p className="text-muted">{t.done.processingBody}</p>
        {sessionId && <Link href={`${to("/pricing/done")}?session_id=${encodeURIComponent(sessionId)}`} className={`${buttonPrimary} gap-2`} data-testid="subscription-check-again"><Icon name="search" />{t.done.checkAgain}</Link>}
        <Link href={to("/pricing")} className={sessionId ? quietLinkClass : `${buttonPrimary} gap-2`}><Icon name="chevron-right" className="rotate-180" />{t.done.back}</Link>
      </div>
    );
  }
  const summary = t.subscription;
  const dateKey = subscriptionDateKey(sub.status, sub.cancelAtPeriodEnd);
  return (
    <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-4 sm:p-8"
      data-testid="subscription-ready" data-plan={sub.plan} data-period={sub.period}>
      <HappyTurtle />
      <h1 className="font-display text-3xl font-semibold">{t.done.title}</h1>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div><dt className="text-sm text-muted">{summary.plan}</dt><dd className="font-semibold" data-testid="subscription-done-plan">{t.subs[sub.plan].name}</dd></div>
        <div><dt className="text-sm text-muted">{summary.period}</dt><dd>{summary.periods[sub.period]}</dd></div>
        <div><dt className="text-sm text-muted">{summary.status}</dt><dd>{subscriptionStatusLabel(sub.status, summary.statuses)}</dd></div>
        <div><dt className="text-sm text-muted">{summary[dateKey]}</dt><dd data-testid="subscription-renewal-date">{sub.currentPeriodEnd ? formatDate(locale, sub.currentPeriodEnd) : summary.dateUnavailable}</dd></div>
      </dl>
      <p className="text-sm text-muted">{t.done.signInNote}</p>
      <Link href={to("/dashboard")} data-testid="subscription-my-codes" className={`${buttonPrimary} gap-2`}>{t.done.goToCodes}<Icon name="chevron-right" /></Link>
    </div>
  );
}
