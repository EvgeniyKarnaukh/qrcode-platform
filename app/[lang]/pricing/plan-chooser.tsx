"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { BillingPeriod, SubscriptionPlan } from "@/modules/billing";
import type { WaitlistPlan } from "@/modules/marketing";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
import { format, formatParts, formatPrice, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
import { joinWaitlistAction, type SubscriptionState, type WaitlistState } from "./actions";
import { DEFAULT_PERIOD, PACKS, PARTNER_MONTHLY, SUBSCRIPTIONS, type PlanFeature } from "./plans";

export type PlanChooserMessages = Pick<PricingMessages, "packs" | "subs" | "waitlist" | "checkout">;

const priceText = "font-display font-semibold";
const card = "flex flex-col gap-5 rounded-card border border-line bg-surface p-5 sm:p-8";

export function PlanChooser({
  locale,
  singlePrice,
  packLinks,
  hrefs,
  t,
  features,
  checkoutAction,
}: {
  hrefs: { create: string; privacy: string; terms: string; refund: string; partner: string };
  features: Record<SubscriptionPlan, PlanFeature[]>;
  checkoutAction: (prev: SubscriptionState, form: FormData) => Promise<SubscriptionState>;
  locale: Locale;
  singlePrice: string;
  /** Checkout links for packs that are on sale. A pack without a link shows the waitlist. */
  packLinks: Partial<Record<WaitlistPlan, string>>;
  t: PlanChooserMessages;
}) {
  const [period, setPeriod] = useState<BillingPeriod>(DEFAULT_PERIOD);
  return (
    <div className="flex flex-col gap-16">
      <section aria-labelledby="packs" className="flex flex-col gap-6">
        <h2 id="packs" className="font-display text-[26px] font-semibold sm:text-[28px]">
          {t.packs.title}
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <article className={card}>
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-semibold">{t.packs.singleName}</h3>
              <span className="text-muted">{t.packs.singleAudience}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className={`${priceText} text-5xl`}>{singlePrice}</span>
              <span className="text-muted">{t.packs.once}</span>
            </div>
            <Link href={hrefs.create} className={`${buttonSecondary} mt-auto min-h-13 border-ink font-semibold`}>
              {t.packs.buySingle}
            </Link>
          </article>
          {PACKS.map((pack) => {
            const href = packLinks[pack.plan];
            return (
              <article
                key={pack.plan}
                className={`${card} ${pack.featured ? "border-2 border-evergreen" : ""}`}
              >
                {pack.featured && (
                  <span className="self-start rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">
                    {t.packs.featuredBadge}
                  </span>
                )}
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-semibold">{format(t.packs.packName, { count: pack.codes })}</h3>
                  <span className="text-muted">{t.packs[pack.noteKey]}</span>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className={`${priceText} text-5xl`}>{formatPrice(locale, pack.price * 100)}</span>
                  <span className="text-muted">{t.packs.once}</span>
                </div>
                {href ? (
                  <Link href={href} className={`${pack.featured ? buttonPrimary : buttonSecondary} mt-auto font-semibold`}>
                    {format(t.packs.buyPack, { count: pack.codes })}
                  </Link>
                ) : (
                  <span className="mt-auto text-sm text-muted">{t.packs.comingSoon}</span>
                )}
              </article>
            );
          })}
        </div>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-2 px-2 text-ink-soft sm:grid-cols-2 lg:grid-cols-4">
          {t.packs.included.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="subs" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-[640px] flex-col gap-1.5">
            <h2 id="subs" className="font-display text-[26px] font-semibold sm:text-[28px]">
              {t.subs.title}
            </h2>
            <p className="text-muted">{t.subs.lead}</p>
          </div>
          <div
            role="group"
            aria-label={t.subs.periodGroup}
            className="inline-flex rounded-control border border-line-strong bg-surface p-1"
          >
            {(["monthly", "yearly"] as const).map((value) => (
              <button
                key={value}
                type="button"
                data-testid={`billing-period-${value}`}
                aria-pressed={period === value}
                onClick={() => setPeriod(value)}
                className={`min-h-10 cursor-pointer rounded-lg px-4 text-[15px] font-medium ${
                  period === value ? "bg-ink text-white" : "text-ink"
                }`}
              >
                {value === "monthly" ? t.subs.monthly : t.subs.yearly}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {SUBSCRIPTIONS.map((sub) => {
            const text = t.subs[sub.plan];
            const showYearly = period === "yearly";
            return (
              <article key={sub.plan} className={card}>
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-semibold">{text.name}</h3>
                  <span className="text-muted">{text.audience}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span data-testid={`subscription-price-${sub.plan}`} className={`${priceText} text-[40px]`}>{formatPrice(locale, showYearly ? sub.yearly : sub.monthly)}</span>
                    <span className="text-muted">{showYearly ? t.subs.perYear : t.subs.perMonth}</span>
                  </div>
                  <span className="text-sm text-muted">
                    {showYearly
                      ? format(t.subs.orPerMonth, { price: formatPrice(locale, sub.monthly) })
                      : format(t.subs.orPerYear, { price: formatPrice(locale, sub.yearly) })}
                  </span>
                </div>
                <ul className="flex list-disc flex-col gap-2 pl-5 text-ink-soft">
                  {features[sub.plan].map((feature) => (
                    <li key={feature.text} className={feature.coming ? "text-muted" : undefined}>{feature.text}</li>
                  ))}
                </ul>
                <SubscriptionForm
                  plan={sub.plan}
                  period={period}
                  action={checkoutAction}
                  t={t.checkout}
                  termsHref={hrefs.terms}
                  refundHref={hrefs.refund}
                />
              </article>
            );
          })}
          <article className="flex flex-col gap-5 rounded-card bg-ink p-4 text-white sm:p-8">
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-semibold">{t.subs.partner.name}</h3>
              <span className="text-[#C9CEDA]">{t.subs.partner.audience}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-[#C9CEDA]">{t.subs.from}</span>
              <span className={`${priceText} text-[40px]`}>{formatPrice(locale, PARTNER_MONTHLY)}</span>
              <span className="text-[#C9CEDA]">{t.subs.perMonth}</span>
            </div>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-[#E4E7EE]">
              {t.subs.partner.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <Link href={hrefs.partner} data-testid="partner-contact" className="mt-auto inline-flex min-h-13 items-center justify-center rounded-control bg-white px-6 font-semibold text-ink hover:bg-ground">
              {t.subs.talkToUs}
            </Link>
          </article>
        </div>
        <p className="text-sm text-muted">{t.subs.creditsNote}</p>
      </section>

      <div id="waitlist" className="scroll-mt-6">
        <WaitlistForm t={t.waitlist} privacyHref={hrefs.privacy} />
      </div>
    </div>
  );
}

function SubscriptionForm({
  plan, period, action, t, termsHref, refundHref,
}: {
  plan: SubscriptionPlan;
  period: BillingPeriod;
  action: (prev: SubscriptionState, form: FormData) => Promise<SubscriptionState>;
  t: PlanChooserMessages["checkout"];
  termsHref: string;
  refundHref: string;
}) {
  const [state, submit, pending] = useActionState<SubscriptionState, FormData>(action, {});
  return (
    <form action={submit} className="mt-auto flex flex-col gap-3">
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="period" value={period} />
      <label className="flex items-start gap-3 text-[15px] leading-snug text-ink-soft">
        <input type="checkbox" name="consent" required data-testid={`subscription-consent-${plan}`}
          aria-invalid={state.error === "consent"} aria-describedby={state.error ? `subscription-error-${plan}` : undefined} className="mt-0.5 size-5 flex-none accent-evergreen" />
        <span>{t.consent}</span>
      </label>
      {state.error && <p role="alert" id={`subscription-error-${plan}`} data-testid={`subscription-error-${plan}`} className="text-sm text-alert">{t.errors[state.error]}</p>}
      <button type="submit" data-testid={`subscribe-${plan}`} disabled={pending} className={buttonPrimary}>
        {pending ? t.opening : t.subscribe}
      </button>
      <p className="text-sm text-muted">{formatParts(t.accept, {
        terms: <Link key="terms" href={termsHref} className="text-evergreen-deep underline underline-offset-4">{t.terms}</Link>,
        refund: <Link key="refund" href={refundHref} className="text-evergreen-deep underline underline-offset-4">{t.refund}</Link>,
      })}</p>
    </form>
  );
}

function WaitlistForm({ t, privacyHref }: { t: PlanChooserMessages["waitlist"]; privacyHref: string }) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlistAction, {});

  return (
    <section
      aria-labelledby="waitlist-title"
      className="mx-auto grid w-full max-w-[960px] grid-cols-1 gap-8 rounded-card border border-line bg-surface p-5 sm:p-10 md:grid-cols-[1fr_1.2fr]"
    >
      <div className="flex flex-col gap-3">
        <h2 id="waitlist-title" className="font-display text-[26px] font-semibold">
          {t.title}
        </h2>
        <p className="text-muted">{t.lead}</p>
      </div>

      {state.joined ? (
        <div role="status" className="flex flex-col gap-2 self-center">
          <strong className="text-lg">{t.joinedTitle}</strong>
          <p className="text-muted">
            {format(t.joinedText, { email: state.joined.email, plan: t.planLabels[state.joined.plan] })}
          </p>
        </div>
      ) : (
        <form action={action} className="flex flex-col gap-4" noValidate>
          <input type="hidden" name="plan" value="partner" />
          <div aria-hidden="true" className="hidden">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <label htmlFor="waitlist-email" className="text-sm font-medium">
            {t.email}
          </label>
          <input
            id="waitlist-email"
            data-testid="partner-waitlist-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.email}
            aria-invalid={Boolean(state.error)}
            aria-describedby="waitlist-help"
            className={inputClass}
          />

          <label htmlFor="waitlist-company" className="text-sm font-medium">
            {t.company} <span className="font-normal text-muted">{t.optional}</span>
          </label>
          <input
            id="waitlist-company"
            name="company"
            autoComplete="organization"
            maxLength={120}
            defaultValue={state.company}
            className={inputClass}
          />

          <span id="waitlist-help" role="status" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>
            {state.error ? (
              t.errors[state.error]
            ) : (
              formatParts(t.privacy, { notice: <Link key="notice" href={privacyHref}>{t.privacyLink}</Link> })
            )}
          </span>
          <button type="submit" disabled={pending} className={buttonPrimary}>
            {pending ? t.submitting : t.submit}
          </button>
        </form>
      )}
    </section>
  );
}
