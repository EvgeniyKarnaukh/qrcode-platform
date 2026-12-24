"use client";

import { useActionState } from "react";
import type { CustomerSubscription } from "@/modules/billing/server";
import { format, formatDate, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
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
  const good = sub.status === "active" || sub.status === "trialing";
  return (
    <section aria-labelledby="subscription-heading" data-testid="subscription-card"
      data-plan={sub.plan} data-status={sub.status} className="flex flex-col rounded-card border border-line bg-surface px-4 pb-3 pt-1.5">
      <h2 id="subscription-heading" className="sr-only">{t.title}</h2>
      <form action={submit}>
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <div className="flex flex-wrap items-center gap-x-1.5">
            <span className="font-semibold">{name}</span>
            <span className={`text-sm ${good ? "text-evergreen-deep" : "text-alert"}`}>
              <span aria-hidden="true" className={`me-1.5 inline-block size-2 rounded-full ${good ? "bg-evergreen" : "bg-alert"}`} />
              {subscriptionStatusLabel(sub.status, t.statuses)}
            </span>
          </div>
          <button type="submit" data-testid="manage-subscription" disabled={pending} className={`${quietLinkClass} min-w-0`}
            aria-label={pending ? t.opening : t.manage}>
            {pending ? t.opening : t.manageShort}<Icon name="chevron-right" />
          </button>
        </div>
        <p className="text-sm text-muted">{sub.currentPeriodEnd ? format(t.dateLines[dateKey], { period: t.periods[sub.period], date: formatDate(locale, sub.currentPeriodEnd) }) : t.periods[sub.period]}</p>
        {sub.status === "past_due" && <p className="mt-2 rounded-control bg-alert-soft p-3 text-ink" role="status" data-testid="subscription-past-due">{t.pastDue}</p>}
        {state.error && <p role="alert" className="mt-2 text-sm text-alert">{t.errors[state.error]}</p>}
      </form>
    </section>
  );
}
