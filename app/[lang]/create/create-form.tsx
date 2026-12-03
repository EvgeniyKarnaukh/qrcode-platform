"use client";

import Link from "next/link";
import { useActionState } from "react";
import { startCheckout, type CreateState } from "./actions";
import { buttonPrimary, inputClass } from "@/app/_components/site-chrome";

export function CreateForm({ price }: { price: string }) {
  const [state, action, pending] = useActionState<CreateState, FormData>(startCheckout, {});
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="destination" className="text-sm font-medium">
          Link the code opens
        </label>
        <input
          id="destination"
          name="destination"
          type="url"
          inputMode="url"
          autoComplete="url"
          required
          placeholder="https://yourcafe.com/menu"
          defaultValue={state.destination}
          aria-invalid={Boolean(state.error)}
          aria-describedby="destination-help"
          className={inputClass}
        />
        <span id="destination-help" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`} role="status">
          {state.error ?? "You can change it any time after printing."}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-medium">
          Name (optional)
        </label>
        <input
          id="name"
          name="name"
          maxLength={120}
          placeholder="Table cards, Dublin"
          defaultValue={state.name}
          className={inputClass}
        />
        <span className="text-sm text-muted">Only you see it, in your dashboard.</span>
      </div>
      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-3 text-[15px] leading-snug text-ink-soft">
          <input
            type="checkbox"
            name="consent"
            required
            aria-invalid={Boolean(state.consentError)}
            aria-describedby="consent-error"
            className="mt-0.5 size-5 flex-none accent-evergreen"
          />
          <span>
            Deliver my code right away. I understand the 14-day statutory withdrawal right ends once it is delivered.
            I accept the{" "}
            <Link href="/terms" className="text-evergreen-deep underline underline-offset-4">
              Terms
            </Link>{" "}
            and the{" "}
            <Link href="/refund-policy" className="text-evergreen-deep underline underline-offset-4">
              refund policy
            </Link>
            .
          </span>
        </label>
        {state.consentError && (
          <span id="consent-error" className="text-sm text-alert" role="status">
            {state.consentError}
          </span>
        )}
      </div>
      <button type="submit" disabled={pending} className={buttonPrimary}>
        {pending ? "Opening secure payment…" : `Pay ${price} and get my code`}
      </button>
      <p className="text-sm text-muted">
        One-time payment, VAT included. Card, Apple Pay or Google Pay through Stripe. No subscription.
      </p>
    </form>
  );
}
