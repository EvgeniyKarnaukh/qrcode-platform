"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useState, useSyncExternalStore } from "react";
import { formatParts, type Locale } from "@/modules/i18n";
import { isPackSku, type PackSku } from "@/modules/billing";
import type { PacksMessages } from "@/messages/packs";
import { buyPack, type PackState } from "./actions";
import { ReviewChoice } from "@/app/_components/review-choice";
import { accountPrimary } from "@/app/_components/chrome-classes";

type Choice = { sku: PackSku; title: string; price: string; note: string; label: string };
const noSubscription = () => () => {};

export function PackButton({ choices, groupLabel, oneTime, reviewLabel, t, links, locale }: {
  choices: Choice[];
  groupLabel: string;
  oneTime: string;
  /** Null while reviews are switched off (ADR 0017). */
  reviewLabel: string | null;
  t: Pick<PacksMessages["packs"], "opening" | "errors" | "consent" | "accept" | "terms" | "refund" | "buy">;
  links: { terms: string; refund: string };
  locale: Locale;
}) {
  const [sku, setSku] = useState<PackSku>("pack_10");
  const [state, action, pending] = useActionState<PackState, FormData>(buyPack, {});
  const [cleared, setCleared] = useState<PackState | null>(null);
  const [consent, setConsent] = useState(false);
  const error = state === cleared ? undefined : state.error;
  const errorId = useId();
  // Native radio values submit through the same form before hydration. A generic
  // button label is true for either, even with scripts turned off.
  const interactive = useSyncExternalStore(noSubscription, () => true, () => false);
  useEffect(() => {
    const readHash = () => {
      const hash = window.location.hash.slice(1);
      if (isPackSku(hash)) setSku(hash);
    };
    const frame = requestAnimationFrame(readHash);
    window.addEventListener("hashchange", readHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", readHash); };
  }, []);
  const choice = choices.find(item => item.sku === sku) ?? choices[0];
  const linkClass = "text-evergreen-deep underline underline-offset-4";
  return (
    <form action={action} className="flex flex-col gap-3" noValidate={interactive}>
      <input type="hidden" name="lang" value={locale} />
      <fieldset className="mb-3 flex min-w-0 flex-col gap-2.5">
        <legend className="sr-only">{groupLabel}</legend>
        {choices.map(item => (
          <label key={item.sku} id={item.sku} className="flex min-h-20 cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-line px-3 py-2.5 has-checked:border-evergreen has-checked:bg-[#f2faf8] sm:gap-3.5 sm:px-4">
            <input type="radio" name="sku" value={item.sku} checked={sku === item.sku}
              onChange={() => { setSku(item.sku); setCleared(state); }}
              data-testid={`pack-option-${item.sku}`} className="size-[22px] shrink-0 accent-evergreen" />
            <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">
              <span className="block text-lg font-semibold">{item.title}</span>
              <span className="block text-[15px] text-muted">{item.note}</span>
            </span>
            <span className="shrink-0 font-display text-[28px] leading-none font-semibold">{item.price}</span>
          </label>
        ))}
      </fieldset>
      <label className="flex cursor-pointer items-start gap-3 rounded-[14px] bg-quiet px-4 py-3.5 text-base leading-[1.45] text-ink">
        <input type="checkbox" name="consent" data-testid={`pack-consent-${sku}`} required
          checked={consent} onChange={event => setConsent(event.target.checked)}
          aria-invalid={error === "consent"} aria-describedby={error ? errorId : undefined}
          className="mt-0.5 size-6 shrink-0 accent-evergreen" />
        <span className="min-w-0">{t.consent}</span>
      </label>
      <ReviewChoice label={reviewLabel} />
      <button type="submit" data-testid={`pack-checkout-${sku}`} disabled={pending} className={`${accountPrimary} min-h-14 w-full [overflow-wrap:anywhere]`}>
        {pending ? t.opening : interactive ? choice.label : t.buy}
      </button>
      <p className="text-sm text-muted">
        {oneTime}{" "}
        {formatParts(t.accept, {
          terms: <Link key="terms" href={links.terms} className={linkClass}>{t.terms}</Link>,
          refund: <Link key="refund" href={links.refund} className={linkClass}>{t.refund}</Link>,
        })}
      </p>
      {error && <p id={errorId} role="alert" data-testid="pack-error" className="text-sm text-alert">{t.errors[error]}</p>}
    </form>
  );
}
