import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import cancelCopy from "@/messages/cancel";
import { getCurrentUser } from "@/modules/auth/server";
import { planFor } from "@/modules/billing/server";
import { format, formatDate } from "@/modules/i18n";
import { formatMoney } from "@/modules/notifications";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { accountHeading, accountQuiet } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { cancelContract } from "../actions";
import { ConfirmCancellation } from "../controls";
import { PlanFrame } from "../frame";
import { MoneyBack } from "../money-back";
import { planBottom, planRow } from "../row-class";
import pricingCopy from "@/messages/pricing";

export function generateMetadata() {
  return seoMetadata("/dashboard/plan/cancel");
}

export default async function CancelPlanPage({ searchParams }: PageProps<"/[lang]/dashboard/plan/cancel">) {
  const [t, pricing, to] = await Promise.all([getMessages(cancelCopy), getMessages(pricingCopy), getHref()]);
  return <PlanFrame back={{ text: pricing.subscription.title, href: to("/dashboard/plan") }} loading={t.loading}><Steps searchParams={searchParams} /></PlanFrame>;
}

async function Steps({ searchParams }: { searchParams: PageProps<"/[lang]/dashboard/plan/cancel">["searchParams"] }) {
  const [{ end }, t, locale, to] = await Promise.all([searchParams, getMessages(cancelCopy), getLocale(), getHref()]);
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/plan/cancel"))}`);
  const view = await planFor(user.id);
  if (!view?.open) redirect(to("/dashboard/plan"));
  const { subscription: sub, offer } = view;
  // Already ending with its period: the only thing left to choose is the money back.
  const canEnd = !sub.cancelAtPeriodEnd;
  if (!offer && !canEnd) redirect(to("/dashboard/plan"));
  const until = sub.currentPeriodEnd ? formatDate(locale, sub.currentPeriodEnd) : "";
  const keep = { href: to("/dashboard/plan"), label: t.plan.keep };

  if (offer && (end === "now" || !canEnd)) return <>
    <MoneyBack quote={offer.quote} pack={false} locale={locale} t={t.money} />
    <ConfirmCancellation t={t} confirm={t.confirm} email={user.email} expectedRefund={offer.quote.refund} keep={keep} action={cancelContract.bind(null, { what: "plan" })} />
  </>;

  if (offer && end !== "period") {
    const row = (value: string, title: string, text: string) => <li><Link href={`${to("/dashboard/plan/cancel")}?end=${value}`} data-testid={`cancel-${value}`} className={planRow}>
      <span className="min-w-0"><span className="block">{title}</span><span className="block text-[15px] font-normal text-muted">{text}</span></span><Icon name="chevron-right" className="text-muted" />
    </Link></li>;
    return <>
      <h1 className={accountHeading}>{t.when.title}</h1>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {row("now", t.when.now, format(t.when.nowText, { amount: formatMoney(offer.quote.refund, offer.quote.currency, locale === "en" ? "en-IE" : locale) }))}
        {row("period", until, t.when.endText)}
      </ul>
      <p className="mt-5 text-muted">{t.when.note}</p>
      <div className={planBottom}><Link href={keep.href} className={`${accountQuiet} min-h-14`}>{keep.label}</Link></div>
    </>;
  }

  return <>
    <h1 className={accountHeading}>{format(t.end.title, { date: until })}</h1>
    <ul className="mt-6 divide-y divide-line border-y border-line text-[17px]">
      {[t.end.tools, t.end.codes, t.end.credits, t.end.noRefund[sub.period]].map((text) => <li key={text} className="py-4">{text}</li>)}
    </ul>
    <ConfirmCancellation t={t} confirm={t.end.confirm} keep={keep} action={cancelContract.bind(null, { what: "plan-end" })} />
  </>;
}
