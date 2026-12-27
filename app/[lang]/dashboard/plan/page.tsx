import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import cancelCopy from "@/messages/cancel";
import pricingCopy from "@/messages/pricing";
import receiptCopy from "@/messages/receipts";
import siteCopy from "@/messages/site";
import { getCurrentUser } from "@/modules/auth/server";
import { SUBSCRIPTION_PRICES } from "@/modules/billing";
import { planFor } from "@/modules/billing/server";
import { format, formatDate, formatPrice } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { accountHeading, accountQuiet } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { manageSubscription } from "../billing-actions";
import { PastDueWarning } from "../subscription-card";
import { keepPlanAction } from "./actions";
import { KeepPlanButton, PortalRow } from "./controls";
import { PlanFrame } from "./frame";
import { planBottom, planRow } from "./row-class";

export function generateMetadata() {
  return seoMetadata("/dashboard/plan");
}

export default async function PlanPage() {
  const [t, site, to] = await Promise.all([getMessages(cancelCopy), getMessages(siteCopy), getHref()]);
  return <PlanFrame back={{ text: site.dashboardUi.title, href: to("/dashboard") }} loading={t.loading}><Plan /></PlanFrame>;
}

async function Plan() {
  const [copy, pricing, receipts, locale, to] = await Promise.all([
    getMessages(cancelCopy), getMessages(pricingCopy), getMessages(receiptCopy), getLocale(), getHref(),
  ]);
  const t = copy.plan;
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/plan"))}`);
  const view = await planFor(user.id);
  if (!view) return <>
    <h1 className={accountHeading}>{pricing.subscription.title}</h1>
    <p className="mt-3 text-muted">{t.none}</p>
    <div className={planBottom}><Link href={to("/pricing")} className={`${accountQuiet} min-h-14`}>{t.seePlans}</Link></div>
  </>;

  const { subscription: sub, open, offer, ending } = view;
  const name = pricing.subs[sub.plan].name;
  const until = sub.currentPeriodEnd ? formatDate(locale, sub.currentPeriodEnd) : "";
  const price = formatPrice(locale, SUBSCRIPTION_PRICES[sub.plan][sub.period].amount);
  const portal = manageSubscription.bind(null, to("/dashboard/plan"));
  const portalRow = (label: string, testId: string) =>
    <li><PortalRow label={label} testId={testId} opening={pricing.subscription.opening} errors={pricing.subscription.errors} action={portal} /></li>;
  const cancelLink = (label: string) => <Link href={to("/dashboard/plan/cancel")} data-testid="cancel-contract" className={`${accountQuiet} min-h-14`}>{label}</Link>;

  return <div data-testid="plan-page" data-plan={sub.plan} data-status={sub.status} data-ends={String(sub.cancelAtPeriodEnd)} className="flex flex-1 flex-col sm:flex-none">
    <h1 className={accountHeading}>{name}</h1>
    <p className="mt-2 text-[17px] text-muted">
      {!open ? t.ended : sub.cancelAtPeriodEnd ? format(t.ends, { date: until }) : format(t.renews[sub.period], { price, date: until })}
    </p>
    {ending && <p className="mt-1 text-[15px] text-muted [overflow-wrap:anywhere]">{format(copy.sentTo, { email: ending.email })}</p>}
    {sub.status === "past_due" && <PastDueWarning t={pricing.subscription} action={portal} />}
    <ul className="mt-6 divide-y divide-line border-y border-line">
      {open && portalRow(t.change, "plan-change")}
      {open && portalRow(t.card, "plan-card")}
      <li><Link href={to("/dashboard/receipts")} className={planRow}>{receipts.nav}<Icon name="chevron-right" className="text-muted" /></Link></li>
    </ul>
    <div className={planBottom}>
      {!open && <Link href={to("/pricing")} className={`${accountQuiet} min-h-14`}>{t.seePlans}</Link>}
      {open && sub.cancelAtPeriodEnd && <KeepPlanButton label={t.keep} failed={t.keepFailed} action={keepPlanAction} />}
      {offer ? <>
        <p className="text-muted">{format(t.changedMind, { date: formatDate(locale, offer.lastDay) })}</p>
        {cancelLink(copy.cancelHere)}
      </> : open && !sub.cancelAtPeriodEnd && cancelLink(t.cancelPlan)}
    </div>
  </div>;
}
