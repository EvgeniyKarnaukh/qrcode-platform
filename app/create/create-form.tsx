"use client";

import { useActionState } from "react";
import { createWithCredit, startCheckout, type CreateState } from "./actions";
import { buttonPrimary, buttonSecondary, inputClass } from "../_components/site-chrome";

export function CreateForm({ price, credits = 0 }: { price: string; credits?: number }) {
  const [state, action, pending] = useActionState<CreateState, FormData>(startCheckout, {});
  const [creditState, creditAction, creditPending] = useActionState<CreateState, FormData>(createWithCredit, {});
  const shown = creditState.error ? creditState : state;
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
          defaultValue={shown.destination}
          aria-invalid={Boolean(shown.error)}
          aria-describedby="destination-help"
          className={inputClass}
        />
        <span id="destination-help" className={`text-sm ${shown.error ? "text-alert" : "text-muted"}`} role="status">
          {shown.error ?? "You can change it any time after printing."}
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
          defaultValue={shown.name}
          className={inputClass}
        />
        <span className="text-sm text-muted">Only you see it, in your dashboard.</span>
      </div>
      {credits > 0 ? (
        <button type="submit" formAction={creditAction} disabled={pending || creditPending} className={buttonPrimary}>
          {creditPending ? "Making your code…" : `Use 1 credit (${credits} left)`}
        </button>
      ) : null}
      <button
        type="submit"
        disabled={pending || creditPending}
        className={credits > 0 ? buttonSecondary : buttonPrimary}
      >
        {pending ? "Opening secure payment…" : `Pay ${price} and get my code`}
      </button>
      <p className="text-sm text-muted">
        One-time payment, VAT included. Card, Apple Pay or Google Pay through Stripe. No subscription.
      </p>
    </form>
  );
}
