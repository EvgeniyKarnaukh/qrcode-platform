"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { formatParts, type Locale } from "@/modules/i18n";
import type { PackSku } from "@/modules/billing";
import type { PacksMessages } from "@/messages/packs";
import { buyPack, type PackState } from "./actions";
import { buttonPrimary } from "@/app/_components/chrome-classes";

export function PackButton({
  sku,
  label,
  t,
  links,
  locale,
}: {
  sku: PackSku;
  label: string;
  t: Pick<PacksMessages["packs"], "opening" | "errors" | "consent" | "accept" | "terms" | "refund">;
  /** Links to /terms and /refund-policy in the page language. */
  links: { terms: string; refund: string };
  /** Page language, so Stripe sends the buyer back to it. */
  locale: Locale;
}) {
  const [state, action, pending] = useActionState<PackState, FormData>(buyPack, {});
  const errorId = useId();
  const linkClass = "text-evergreen-deep underline underline-offset-4";
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="sku" value={sku} />
      <input type="hidden" name="lang" value={locale} />
      <label className="flex items-start gap-3 text-[15px] leading-snug text-ink-soft">
        <input
          type="checkbox"
          name="consent"
          data-testid={`pack-consent-${sku}`}
          required
          aria-invalid={state.error === "consent"}
          aria-describedby={state.error ? errorId : undefined}
          className="mt-0.5 size-5 flex-none accent-evergreen"
        />
        <span>
          {t.consent}
        </span>
      </label>
      <button type="submit" data-testid={`pack-checkout-${sku}`} disabled={pending} className={buttonPrimary}>
        {pending ? t.opening : label}
      </button>
      <p className="text-sm text-muted">
        {formatParts(t.accept, {
          terms: (
            <Link key="terms" href={links.terms} className={linkClass}>
              {t.terms}
            </Link>
          ),
          refund: (
            <Link key="refund" href={links.refund} className={linkClass}>
              {t.refund}
            </Link>
          ),
        })}
      </p>
      {state.error ? (
        <p id={errorId} role="alert" className="text-sm text-alert">
          {t.errors[state.error]}
        </p>
      ) : null}
    </form>
  );
}
