"use client";

import { useActionState } from "react";
import type { CustomerSubscription } from "@/modules/billing/server";
import { formatDate, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
import { buttonSecondary } from "@/app/_components/chrome-classes";
import { subscriptionDateKey, subscriptionStatusLabel } from "../pricing/plans";
import type { PortalState } from "./billing-actions";

export function SubscriptionCard({ sub, name, t, locale, action }: {
  sub: Pick<CustomerSubscription, "plan" | "period" | "status" | "currentPeriodEnd" | "cancelAtPeriodEnd">;
  name: string;
  t: PricingMessages["subscription"];
  locale: Locale;
  action: (prev: PortalState, form: FormData) => Promise<PortalState>;
}) {
  const [state, submit, pending] = useActionState<PortalState, FormData>(action, {});
  const dateKey = subscriptionDateKey(sub.status, sub.cancelAtPeriodEnd);
  return (
    <section aria-labelledby="subscription-heading" data-testid="subscription-card"
      data-plan={sub.plan} data-status={sub.status} className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:p-6">
      <h2 id="subscription-heading" className="font-display text-2xl font-semibold">{t.title}</h2>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="text-sm text-muted">{t.plan}</dt><dd className="font-semibold">{name}</dd></div>
        <div><dt className="text-sm text-muted">{t.period}</dt><dd>{t.periods[sub.period]}</dd></div>
        <div><dt className="text-sm text-muted">{t.status}</dt><dd>{subscriptionStatusLabel(sub.status, t.statuses)}</dd></div>
        <div><dt className="text-sm text-muted">{t[dateKey]}</dt><dd>{sub.currentPeriodEnd ? formatDate(locale, sub.currentPeriodEnd) : t.dateUnavailable}</dd></div>
      </dl>
      {sub.status === "past_due" && <p className="rounded-control bg-alert-soft p-3 text-ink" role="status" data-testid="subscription-past-due">{t.pastDue}</p>}
      <p className="text-sm text-muted">{t.promise}</p>
      <form action={submit} className="flex flex-col items-start gap-2">
        <button type="submit" data-testid="manage-subscription" disabled={pending} className={buttonSecondary}>
          {pending ? t.opening : t.manage}
        </button>
        {state.error && <p role="alert" className="text-sm text-alert">{t.errors[state.error]}</p>}
      </form>
    </section>
  );
}
