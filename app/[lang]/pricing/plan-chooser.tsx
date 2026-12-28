"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type RefObject } from "react";
import { packSavingPercent, pricePerCode, type BillingPeriod, type SubscriptionPlan } from "@/modules/billing";
import type { WaitlistPlan } from "@/modules/marketing";
import { accountPrimary, accountQuiet, accountSheetHeading, inputClass } from "@/app/_components/chrome-classes";
import { Sheet } from "@/app/_components/account/sheet";
import { ReviewChoice } from "@/app/_components/review-choice";
import { Icon } from "@/app/_components/icon";
import { format, formatParts, formatPrice, plural, type Locale } from "@/modules/i18n";
import type { PricingMessages } from "@/messages/pricing";
import { joinWaitlistAction, type SubscriptionState, type WaitlistState } from "./actions";
import { DEFAULT_PERIOD, PACKS, PARTNER_MONTHLY, SUBSCRIPTIONS, prominentFeatureKeys, type PlanFeature } from "./plans";

export type PlanChooserMessages = Pick<PricingMessages, "packs" | "subs" | "waitlist" | "checkout">;
type CheckoutAction = (prev: SubscriptionState, form: FormData) => Promise<SubscriptionState>;
type Hrefs = { create: string; privacy: string; terms: string; refund: string; partner: string };
const buyClass = `${accountPrimary} min-h-14 w-full [overflow-wrap:anywhere]`;
const listClass = "flex flex-col gap-2.5";

function CheckRow({ text, coming = false }: { text: string; coming?: boolean }) {
  return <li className={`flex items-start gap-2.5 ${coming ? "text-muted" : "text-ink"}`}>
    <Icon name={coming ? "minus" : "check"} className="mt-0.5 size-5 text-evergreen" />
    <span className="min-w-0 [overflow-wrap:anywhere]">{text}</span>
  </li>;
}

export function PlanChooser({ locale, singlePrice, packLinks, hrefs, t, vat, close, features, checkoutAction, reviewLabel }: {
  hrefs: Hrefs;
  features: Record<SubscriptionPlan, PlanFeature[]>;
  checkoutAction: CheckoutAction;
  locale: Locale;
  singlePrice: string;
  packLinks: Partial<Record<WaitlistPlan, string>>;
  t: PlanChooserMessages;
  vat: string;
  close: string;
  /** Null while reviews are switched off (ADR 0017). */
  reviewLabel: string | null;
}) {
  const [count, setCount] = useState<number>(1);
  const [period, setPeriod] = useState<BillingPeriod>(DEFAULT_PERIOD);
  const [plan, setPlan] = useState<SubscriptionPlan>("business");
  const [active, setActive] = useState<"plan" | "partner" | null>(null);
  const [session, setSession] = useState(0);
  const planOpener = useRef<HTMLElement>(null);
  const partnerOpener = useRef<HTMLButtonElement>(null);
  const choices = [
    { codes: 1, price: singlePrice, note: t.packs.singleAudience, href: hrefs.create, buy: format(t.packs.buySinglePrice, { price: singlePrice }) },
    ...PACKS.map(pack => {
      const price = formatPrice(locale, pack.amount);
      return { codes: pack.codes, price, note: format(t.packs[pack.noteKey], { price: formatPrice(locale, pricePerCode(pack.plan)), saving: packSavingPercent(pack.plan) }), href: packLinks[pack.plan], buy: format(t.packs.buyPackPrice, { count: pack.codes, price }) };
    }),
  ];
  const choice = choices.find(item => item.codes === count) ?? choices[0];

  // #waitlist is an existing public destination. Open the sheet on direct visits
  // and fragment navigation, not by reading a browser value during prerender.
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === "#waitlist") setActive(current => current ?? "partner");
    };
    const frame = requestAnimationFrame(checkHash);
    window.addEventListener("hashchange", checkHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", checkHash); };
  }, []);
  const closePartner = () => {
    setActive(null);
    if (window.location.hash === "#waitlist") window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  };

  return <>
    <section aria-labelledby="packs" className="mx-auto w-full max-w-[600px] px-5 pb-[52px]">
      <h2 id="packs" className="sr-only">{t.packs.title}</h2>
      <fieldset className="flex min-w-0 flex-col gap-2.5">
        <legend className="sr-only">{t.packs.chooseCount}</legend>
        {choices.map(item => <label key={item.codes} className="flex min-h-[76px] cursor-pointer items-center gap-2.5 rounded-[16px] border-2 border-line px-3 py-2.5 has-checked:border-evergreen has-checked:bg-[#f2faf8] sm:gap-3.5 sm:px-4">
          <input type="radio" name="code-count" value={item.codes} checked={count === item.codes} onChange={() => setCount(item.codes)} data-testid={`pack-choice-${item.codes}`} className="size-[22px] shrink-0 accent-evergreen" />
          <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">
            <span className="block text-[18px] font-semibold">{plural(locale, item.codes, t.packs.codeCount)}</span>
            <span className="block text-[15px] text-muted">{item.note}</span>
          </span>
          <span className="shrink-0 font-display text-[28px] font-semibold leading-none">{item.price}<span className="sr-only"> {t.packs.once}</span></span>
        </label>)}
      </fieldset>
      <div className="mt-4 mb-[22px]">
        {choice.href ? <Link href={choice.href} data-testid="pack-buy" className={buyClass}>{choice.buy}</Link> : <p data-testid="pack-buy" className="text-center text-muted">{t.packs.comingSoon}</p>}
        <noscript><ul className="mt-3 flex flex-col gap-2">{choices.slice(1).map(item => <li key={item.codes}>{item.href ? <Link href={item.href} data-testid={`pack-fallback-${item.codes}`}>{item.buy}</Link> : t.packs.comingSoon}</li>)}</ul></noscript>
      </div>
      <ul className={listClass}>{t.packs.included.map(item => <CheckRow key={item} text={item} />)}</ul>
    </section>

    <section aria-labelledby="subs" className="bg-quiet px-5 py-[52px]">
      <div className="mx-auto max-w-[1080px]">
        <div className="flex flex-col gap-[22px] md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-[520px]">
            <h2 id="subs" className="font-display text-[30px] font-semibold leading-[1.08] tracking-[-.02em] sm:text-[40px]">{t.subs.title}</h2>
            <p className="mt-3 text-[17px] text-muted">{t.subs.lead}</p>
          </div>
          <div role="group" aria-label={t.subs.periodGroup} className="grid w-full grid-cols-[2fr_3fr] rounded-[14px] bg-white p-1 md:max-w-[390px]">
            {(["monthly", "yearly"] as const).map(value => <button key={value} type="button" data-testid={`billing-period-${value}`} aria-pressed={period === value} onClick={() => setPeriod(value)} className={`min-h-11 min-w-0 cursor-pointer rounded-[11px] px-2 py-1 text-[15px] font-semibold leading-snug [overflow-wrap:anywhere] ${period === value ? "bg-ink text-white" : "text-ink"}`}>{t.subs[value]}</button>)}
          </div>
        </div>
        <div className="my-3.5 grid gap-3.5 md:grid-cols-2">
          {SUBSCRIPTIONS.map(sub => {
            const text = t.subs[sub.plan];
            const keys = prominentFeatureKeys(sub.plan, features[sub.plan]);
            const primary = keys.flatMap(key => features[sub.plan].filter(item => item.key === key));
            const more = features[sub.plan].filter(item => !keys.includes(item.key));
            return <article key={sub.plan} className="flex min-w-0 flex-col gap-[18px] rounded-[20px] bg-white p-5 sm:p-7">
              <div><h3 className="text-xl font-semibold">{text.name}</h3><p className="mt-0.5 text-muted">{text.audience}</p></div>
              <PlanPrice sub={sub} period={period} locale={locale} t={t.subs} testId={`subscription-price-${sub.plan}`} />
              <ul className={listClass} data-testid={`featured-${sub.plan}`}>{primary.map(item => <CheckRow key={item.key} text={item.text} coming={item.coming} />)}</ul>
              <details data-testid={`plan-more-${sub.plan}`} className="public-details group -my-2">
                <summary data-testid={`plan-more-toggle-${sub.plan}`} className="flex min-h-11 cursor-pointer items-center gap-1.5 font-medium text-muted">
                  <span className="group-open:hidden">{plural(locale, more.length, t.subs.showMore)}</span><span className="hidden group-open:inline">{t.subs.showLess}</span><Icon name="chevron-down" className="details-chevron size-[18px]" />
                </summary>
                <ul className={`${listClass} pb-2`} data-testid={`extra-${sub.plan}`}>{more.map(item => <CheckRow key={item.key} text={item.text} coming={item.coming} />)}</ul>
              </details>
              <button type="button" data-testid={`choose-${sub.plan}`} aria-haspopup="dialog" aria-expanded={active === "plan" && plan === sub.plan} onClick={event => { planOpener.current = event.currentTarget; setPlan(sub.plan); setSession(n => n + 1); setActive("plan"); }} className={`${buyClass} mt-auto`}>{format(t.subs.choose, { plan: text.name })}</button>
            </article>;
          })}
        </div>
        <button id="waitlist" ref={partnerOpener} type="button" data-testid="partner-open" aria-haspopup="dialog" aria-expanded={active === "partner"} onClick={() => setActive("partner")} className="flex min-h-[54px] w-full cursor-pointer items-center gap-3.5 rounded-[20px] bg-white p-5 text-left sm:p-7">
          <Icon name="briefcase" className="size-[21px] text-evergreen" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left sm:flex-row sm:items-center sm:gap-4">
            <span className="min-w-0 flex-1"><span className="block text-[17px] font-medium">{t.subs.partner.name}</span><span className="block text-[15px] text-muted">{t.subs.partner.audience}</span></span>
            <span className="text-[15px] font-medium text-ink">{format(t.subs.partner.fromMonthly, { price: formatPrice(locale, PARTNER_MONTHLY) })}</span>
          </span>
          <Icon name="chevron-right" className="size-[18px] text-muted" />
        </button>
        <p className="mt-4 text-[15px] text-muted">{t.subs.creditsNote}</p>
      </div>
    </section>
    {/* Both sheets are in the initial HTML; closing never hides or removes the
        text from search engines. Remount the subscription form on each opening. */}
    <SubscriptionForm key={session} open={active === "plan"} onClose={() => setActive(null)} opener={planOpener} plan={plan} period={period} action={checkoutAction} t={t} locale={locale} vat={vat} close={close} hrefs={hrefs} reviewLabel={reviewLabel} />
    <WaitlistForm open={active === "partner"} onClose={closePartner} opener={partnerOpener} t={t} close={close} hrefs={hrefs} />
  </>;
}

function PlanPrice({ sub, period, locale, t, testId }: { sub: typeof SUBSCRIPTIONS[number]; period: BillingPeriod; locale: Locale; t: PlanChooserMessages["subs"]; testId: string }) {
  const yearly = period === "yearly";
  return <div className="flex flex-col gap-1">
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span data-testid={testId} className="font-display text-[44px] font-semibold leading-none">{formatPrice(locale, sub[period])}</span>
      <span className="text-muted">{yearly ? t.perYear : t.perMonth}</span>
    </div>
    <span className="text-[15px] text-muted">{yearly ? format(t.orPerMonth, { price: formatPrice(locale, sub.monthly) }) : format(t.orPerYear, { price: formatPrice(locale, sub.yearly) })}</span>
  </div>;
}

function SubscriptionForm({ open, onClose, opener, plan, period, action, t, locale, vat, close, hrefs, reviewLabel }: {
  open: boolean; onClose: () => void; opener: RefObject<HTMLElement | null>;
  plan: SubscriptionPlan; period: BillingPeriod; action: CheckoutAction; t: PlanChooserMessages; locale: Locale; vat: string; close: string; hrefs: Hrefs; reviewLabel: string | null;
}) {
  const [state, submit, pending] = useActionState<SubscriptionState, FormData>(action, {});
  const sub = SUBSCRIPTIONS.find(item => item.plan === plan)!;
  const name = t.subs[plan].name;
  const yearly = period === "yearly";
  const text = t.checkout;
  return <Sheet open={open} onClose={onClose} label={name} testId="plan-sheet" busy={pending} opener={opener}>
    <div>
      <h2 className={accountSheetHeading}>{name}</h2>
      <p className="mt-2 text-[18px]"><strong data-testid="plan-sheet-price">{formatPrice(locale, sub[period])}</strong> <span className="text-muted">{yearly ? t.subs.perYear : t.subs.perMonth}</span></p>
      <p className="text-[15px] text-muted">{vat}</p>
    </div>
    <p className="text-muted">{yearly ? text.renewsYearly : text.renewsMonthly}</p>
    <form action={submit} className="flex flex-col gap-4">
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="period" value={period} />
      <label className="flex cursor-pointer items-start gap-3 rounded-[14px] bg-quiet p-3.5 leading-snug text-ink">
        <input type="checkbox" name="consent" required data-testid={`subscription-consent-${plan}`} aria-invalid={state.error === "consent"} aria-describedby={state.error ? `subscription-error-${plan}` : undefined} className="mt-0.5 size-6 shrink-0 accent-evergreen" />
        <span>{text.consent}</span>
      </label>
      <ReviewChoice label={reviewLabel} />
      {state.error && <p role="alert" id={`subscription-error-${plan}`} data-testid={`subscription-error-${plan}`} className="text-sm text-alert">{text.errors[state.error]}</p>}
      <button type="submit" data-testid={`subscribe-${plan}`} disabled={pending} className={buyClass}>{pending ? text.opening : text.subscribe}</button>
      <p className="text-sm text-muted">{formatParts(text.accept, {
        terms: <Link key="terms" href={hrefs.terms} className="text-evergreen-deep underline underline-offset-4">{text.terms}</Link>,
        refund: <Link key="refund" href={hrefs.refund} className="text-evergreen-deep underline underline-offset-4">{text.refund}</Link>,
      })}</p>
    </form>
    <button type="button" data-testid="plan-close" disabled={pending} onClick={onClose} className={`${accountQuiet} w-full`}>{close}</button>
  </Sheet>;
}

function WaitlistForm({ open, onClose, opener, t, close, hrefs }: { open: boolean; onClose: () => void; opener: RefObject<HTMLButtonElement | null>; t: PlanChooserMessages; close: string; hrefs: Hrefs }) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlistAction, {});
  const text = t.waitlist;
  return <Sheet open={open} onClose={onClose} label={t.subs.partner.name} testId="partner-sheet" busy={pending} opener={opener}>
    <h2 className={accountSheetHeading}>{t.subs.partner.name}</h2>
    <ul className={listClass}>{t.subs.partner.features.map(feature => <CheckRow key={feature} text={feature} />)}</ul>
    <p className="text-muted">{text.lead}</p>
    {state.joined ? <div role="status" data-testid="partner-joined" className="flex flex-col gap-2 [overflow-wrap:anywhere]"><strong className="text-lg">{text.joinedTitle}</strong><p className="text-muted">{format(text.joinedText, { email: state.joined.email, plan: text.planLabels[state.joined.plan] })}</p></div> : (
      <form aria-label={text.title} action={action} className="flex flex-col gap-3" noValidate>
        <input type="hidden" name="plan" value="partner" />
        <div aria-hidden="true" className="hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label htmlFor="waitlist-email" className="text-sm font-medium">{text.email}</label>
        <input id="waitlist-email" data-sheet-focus data-testid="partner-waitlist-email" name="email" type="email" autoComplete="email" required defaultValue={state.email} aria-invalid={Boolean(state.error)} aria-describedby={state.error ? "waitlist-help waitlist-privacy" : "waitlist-privacy"} className={inputClass} />
        <label htmlFor="waitlist-company" className="text-sm font-medium">{text.company} <span className="font-normal text-muted">{text.optional}</span></label>
        <input id="waitlist-company" data-testid="partner-company" name="company" autoComplete="organization" maxLength={120} defaultValue={state.company} className={inputClass} />
        {state.error && <p id="waitlist-help" role="alert" data-testid="partner-error" className="text-sm text-alert">{text.errors[state.error]}</p>}
        <button type="submit" data-testid="partner-submit" disabled={pending} className={buyClass}>{pending ? text.submitting : text.submit}</button>
        <p id="waitlist-privacy" className="text-sm text-muted">{formatParts(text.privacy, { notice: <Link key="notice" href={hrefs.privacy}>{text.privacyLink}</Link> })}</p>
      </form>
    )}
    <Link href={hrefs.partner} data-testid="partner-contact" className="text-evergreen-deep underline underline-offset-4">{t.subs.talkToUs}</Link>
    <button type="button" data-testid="partner-close" disabled={pending} onClick={onClose} className={`${accountQuiet} w-full`}>{close}</button>
  </Sheet>;
}
