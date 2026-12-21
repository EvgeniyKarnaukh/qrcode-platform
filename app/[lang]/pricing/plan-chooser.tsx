"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { BillingPeriod, WaitlistPlan } from "@/modules/marketing";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
import { format, formatPrice, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
import { joinWaitlistAction, type WaitlistState } from "./actions";
import { DEFAULT_PERIOD, PACKS, SUBSCRIPTIONS, WAITLIST_PLAN_ORDER } from "./plans";

export type PlanChooserMessages = Pick<PricingMessages, "packs" | "subs" | "waitlist">;

const priceText = "font-display font-semibold";
const card = "flex flex-col gap-5 rounded-card border border-line bg-surface p-7 sm:p-8";

export function PlanChooser({
  locale,
  singlePrice,
  packLinks,
  hrefs,
  t,
}: {
  hrefs: { create: string; privacy: string };
  locale: Locale;
  singlePrice: string;
  /** Checkout links for packs that are on sale. A pack without a link shows the waitlist. */
  packLinks: Partial<Record<WaitlistPlan, string>>;
  t: PlanChooserMessages;
}) {
  const [period, setPeriod] = useState<BillingPeriod>(DEFAULT_PERIOD);
  const [plan, setPlan] = useState<WaitlistPlan>("business");
  const formRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const choose = (next: WaitlistPlan) => {
    setPlan(next);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    emailRef.current?.focus({ preventScroll: true });
  };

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
            <div className="flex items-baseline gap-2">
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
                <div className="flex items-baseline gap-2">
                  <span className={`${priceText} text-5xl`}>{formatPrice(locale, pack.price * 100)}</span>
                  <span className="text-muted">{t.packs.once}</span>
                </div>
                {href ? (
                  <Link href={href} className={`${pack.featured ? buttonPrimary : buttonSecondary} mt-auto font-semibold`}>
                    {format(t.packs.buyPack, { count: pack.codes })}
                  </Link>
                ) : (
                  <button type="button" onClick={() => choose(pack.plan)} className={`${buttonSecondary} mt-auto`}>
                    {t.packs.comingSoon}
                  </button>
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
            const dark = sub.plan === "partner";
            const text = t.subs[sub.plan];
            const showYearly = period === "yearly" && sub.yearly !== null;
            return (
              <article
                key={sub.plan}
                className={`flex flex-col gap-5 rounded-card p-7 sm:p-8 ${
                  dark ? "bg-ink text-white" : "border border-line bg-surface"
                }`}
              >
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-semibold">{text.name}</h3>
                  <span className={dark ? "text-[#C9CEDA]" : "text-muted"}>{text.audience}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-2">
                    {sub.yearly === null && <span className="text-[#C9CEDA]">{t.subs.from}</span>}
                    <span className={`${priceText} text-[40px]`}>{formatPrice(locale, (showYearly ? sub.yearly ?? sub.monthly : sub.monthly) * 100)}</span>
                    <span className={dark ? "text-[#C9CEDA]" : "text-muted"}>
                      {showYearly ? t.subs.perYear : t.subs.perMonth}
                    </span>
                  </div>
                  {sub.yearly !== null && (
                    <span className="text-sm text-muted">
                      {showYearly
                        ? format(t.subs.orPerMonth, { price: formatPrice(locale, sub.monthly * 100) })
                        : format(t.subs.orPerYear, { price: formatPrice(locale, (sub.yearly ?? 0) * 100) })}
                    </span>
                  )}
                </div>
                <ul className={`flex list-disc flex-col gap-2 pl-5 ${dark ? "text-[#E4E7EE]" : "text-ink-soft"}`}>
                  {text.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => choose(sub.plan)}
                  className={`mt-auto inline-flex min-h-13 cursor-pointer items-center justify-center rounded-control px-6 font-semibold ${
                    dark ? "bg-white text-ink hover:bg-ground" : "bg-ink text-white hover:bg-ink-soft"
                  }`}
                >
                  {dark ? t.subs.talkToUs : format(t.subs.joinWaitlist, { plan: text.name })}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <div ref={formRef} id="waitlist" className="scroll-mt-6">
        <WaitlistForm plan={plan} onPlanChange={setPlan} period={period} emailRef={emailRef} t={t.waitlist} privacyHref={hrefs.privacy} />
      </div>
    </div>
  );
}

function WaitlistForm({
  plan,
  onPlanChange,
  period,
  emailRef,
  t,
  privacyHref,
}: {
  t: PlanChooserMessages["waitlist"];
  privacyHref: string;
  plan: WaitlistPlan;
  onPlanChange: (plan: WaitlistPlan) => void;
  period: BillingPeriod;
  emailRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlistAction, {});

  return (
    <section
      aria-labelledby="waitlist-title"
      className="mx-auto grid w-full max-w-[960px] grid-cols-1 gap-8 rounded-card border border-line bg-surface p-7 sm:p-10 md:grid-cols-[1fr_1.2fr]"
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
          <input type="hidden" name="period" value={period} />
          <div aria-hidden="true" className="hidden">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <label htmlFor="waitlist-plan" className="text-sm font-medium">
            {t.plan}
          </label>
          <select
            id="waitlist-plan"
            name="plan"
            value={plan}
            onChange={(event) => onPlanChange(event.target.value as WaitlistPlan)}
            className={inputClass}
          >
            {WAITLIST_PLAN_ORDER.map((value) => (
              <option key={value} value={value}>
                {t.planLabels[value]}
              </option>
            ))}
          </select>

          <label htmlFor="waitlist-email" className="text-sm font-medium">
            {t.email}
          </label>
          <input
            ref={emailRef}
            id="waitlist-email"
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
              <>
                {t.privacyBefore}
                <Link href={privacyHref}>{t.privacyLink}</Link>
                {t.privacyAfter}
              </>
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
