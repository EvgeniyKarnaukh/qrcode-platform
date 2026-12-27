"use client";

import { useActionState, useId } from "react";
import type { CustomerSubscription } from "@/modules/billing/server";
import { format, formatDate, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
import { Icon } from "@/app/_components/icon";
import { accountQuiet } from "@/app/_components/chrome-classes";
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
  const id = useId();
  const date = sub.currentPeriodEnd ? format(t.shortDates[dateKey], { date: formatDate(locale, sub.currentPeriodEnd) }) : t.periods[sub.period];
  return <section data-testid="subscription-card" data-plan={sub.plan} data-status={sub.status} className="min-w-0">
    <form action={submit}>
      <button type="submit" data-testid="manage-subscription" disabled={pending}
        aria-labelledby={pending ? `${id}-plan` : `${id}-manage ${id}-plan ${id}-date`}
        aria-describedby={!good ? `${id}-status` : undefined}
        className="flex min-h-16 w-full cursor-pointer items-center gap-[14px] px-[14px] py-2 text-start leading-[1.35] hover:bg-ground active:bg-ground focus-visible:outline-offset-[-3px] disabled:opacity-50">
        <Icon name="card" className="size-[21px]! text-evergreen" />
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <span id={`${id}-manage`} className="sr-only">{t.manage}</span>
          <span id={`${id}-plan`} className="block text-[17px] font-semibold text-ink">{pending ? t.opening : format(t.planName, { plan: name })}</span>
          {!good && <span id={`${id}-status`} className="block text-[15px] text-alert">{subscriptionStatusLabel(sub.status, t.statuses)}</span>}
          <span className="sr-only">{good ? subscriptionStatusLabel(sub.status, t.statuses) : ""}</span>
          <span id={`${id}-date`} className="block text-[15px] text-muted">{date}</span>
        </span>
        <Icon name="chevron-right" className="size-[18px]! text-muted" />
      </button>
      {state.error && <p role="alert" className="px-[14px] pb-2 text-alert">{t.errors[state.error]}</p>}
    </form>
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
