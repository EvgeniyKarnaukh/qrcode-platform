"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { CustomerSubscription } from "@/modules/billing/server";
import { format, formatDate, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
import { Icon } from "@/app/_components/icon";
import { accountQuiet } from "@/app/_components/chrome-classes";
import { subscriptionDateKey, subscriptionStatusLabel } from "../pricing/plans";
import type { PortalState } from "./billing-actions";

export function SubscriptionCard({ sub, name, t, locale, href }: {
  sub: Pick<CustomerSubscription, "plan" | "period" | "status" | "currentPeriodEnd" | "cancelAtPeriodEnd">;
  name: string;
  t: PricingMessages["subscription"];
  locale: Locale;
  href: string;
}) {
  const dateKey = subscriptionDateKey(sub.status, sub.cancelAtPeriodEnd);
  const good = sub.status === "active" || sub.status === "trialing";
  const date = sub.currentPeriodEnd ? format(t.shortDates[dateKey], { date: formatDate(locale, sub.currentPeriodEnd) }) : t.periods[sub.period];
  return <section data-testid="subscription-card" data-plan={sub.plan} data-status={sub.status} className="min-w-0">
    <Link href={href} data-testid="manage-subscription"
      className="flex min-h-16 w-full items-center gap-[14px] px-[14px] py-2 text-start leading-[1.35] text-ink no-underline hover:bg-ground active:bg-ground focus-visible:outline-offset-[-3px]">
      <Icon name="card" className="size-[21px]! text-evergreen" />
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        {/* The row is named by its own content, so that a screen reader hears what is on screen. */}
        <span className="sr-only">{t.manage}</span>
        <span className="block text-[17px] font-semibold">{format(t.planName, { plan: name })}</span>
        <span className={good ? "sr-only" : "block text-[15px] text-alert"}>{subscriptionStatusLabel(sub.status, t.statuses)}</span>
        <span className="block text-[15px] text-muted">{date}</span>
      </span>
      <Icon name="chevron-right" className="size-[18px]! text-muted" />
    </Link>
  </section>;
}

export function PastDueWarning({ t, action }: { t: PricingMessages["subscription"]; action: (prev: PortalState, form: FormData) => Promise<PortalState> }) {
  const [state, submit, pending] = useActionState<PortalState, FormData>(action, {});
  return <form action={submit} data-testid="subscription-past-due" className="mt-5 rounded-[14px] bg-alert-soft p-4">
    <p role="status">{t.pastDue}</p>
    <button type="submit" disabled={pending} className={`${accountQuiet} mt-3 bg-white!`}>{pending ? t.opening : t.manage}</button>
    {state.error && <p role="alert" className="text-alert">{t.errors[state.error]}</p>}
  </form>;
}
