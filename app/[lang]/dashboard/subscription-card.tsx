"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { CustomerSubscription } from "@/modules/billing/server";
import { format, formatDate, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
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
  return <section data-testid="subscription-card" data-plan={sub.plan} data-status={sub.status} className="min-w-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-[15px] text-muted">
          {!good && <p className="text-alert">{subscriptionStatusLabel(sub.status, t.statuses)}</p>}
          <span className="font-medium">{name}</span>
          <span className="sr-only">{good ? subscriptionStatusLabel(sub.status, t.statuses) : ""}</span>
          <p>{sub.currentPeriodEnd ? format(t.dateLines[dateKey], { period: t.periods[sub.period], date: formatDate(locale, sub.currentPeriodEnd) }) : t.periods[sub.period]}</p>
        </div>
        <Link href={href} data-testid="manage-subscription" className="inline-flex min-h-11 shrink-0 items-center font-semibold text-evergreen-deep no-underline"
          aria-label={t.manage}>{t.manageShort}</Link>
      </div>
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
