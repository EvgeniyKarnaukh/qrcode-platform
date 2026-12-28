import { conversionValue } from "@/modules/consent";
import { PurchaseConversion } from "@/app/_components/consent/conversion";
import { FoundSection } from "@/app/_components/consent/found-section";
import { seoMetadata } from "@/app/_lib/seo";
import { HappyTurtle } from "@/app/_components/turtle";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { fulfillSubscriptionCheckout } from "@/modules/billing/server";
import { format, formatParts, formatDate, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PricingMessages } from "@/messages/pricing";
import { Moment, MomentContent, MomentMark, MomentWaiting, momentPrimary, momentTextButton } from "@/app/_components/account/moment";
import { getCurrentUser } from "@/modules/auth/server";
import { subscriptionDateKey, subscriptionStatusLabel } from "../plans";

export function generateMetadata() {
  return seoMetadata("/pricing/done");
}

export default async function SubscriptionDonePage({ searchParams }: PageProps<"/[lang]/pricing/done">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return <Moment>
    <Suspense fallback={<MomentWaiting>{t.done.confirming}</MomentWaiting>}>
      <Result searchParams={searchParams} t={t} locale={locale} to={to} />
    </Suspense>
  </Moment>;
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
    return <MomentContent testId="subscription-processing" picture={<MomentMark />} title={t.done.processingTitle} lead={<p>{t.done.processingBody}</p>}>
      {sessionId && <Link href={`${to("/pricing/done")}?session_id=${encodeURIComponent(sessionId)}`} className={momentPrimary} data-testid="subscription-check-again">{t.done.checkAgain}</Link>}
      <Link href={to("/pricing")} className={sessionId ? momentTextButton : momentPrimary}>{t.done.back}</Link>
    </MomentContent>;
  }
  const value = sub.checkoutPaid ? conversionValue(sub.checkoutPaid) : null;
  const summary = t.subscription;
  const dateKey = subscriptionDateKey(sub.status, sub.cancelAtPeriodEnd);
  const user = await getCurrentUser();
  const period = summary.periods[sub.period];
  return <MomentContent testId="subscription-ready" data={{ "data-plan": sub.plan, "data-period": sub.period }}
    picture={<HappyTurtle />} title={formatParts(t.planDone.welcome, { plan: <span key="plan" data-testid="subscription-done-plan">{t.subs[sub.plan].name}</span> })}
    lead={<><p data-testid="subscription-renewal-date">{sub.currentPeriodEnd ? format(summary.dateLines[dateKey], { period, date: formatDate(locale, sub.currentPeriodEnd) }) : period}</p>
      {sub.status !== "active" && <p>{subscriptionStatusLabel(sub.status, summary.statuses)}</p>}</>}
    note={!user && <p>{t.done.signInNote}</p>}>
    {sessionId && value !== null && sub.checkoutItem && <PurchaseConversion sessionId={sessionId} value={value} item={sub.checkoutItem} />}
    <Link href={to("/dashboard")} data-testid="subscription-my-codes" className={momentPrimary}>{t.planDone.openAccount}</Link>
    {sessionId && <Suspense fallback={null}><FoundSection sessionId={sessionId} /></Suspense>}
  </MomentContent>;
}
