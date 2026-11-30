"use client";

import { useActionState } from "react";
import { startCheckout, type CreateState } from "./actions";
import { buttonPrimary, inputClass } from "@/app/_components/site-chrome";
import { CodeStyleField } from "@/app/_components/style/code-style-field";
import type { CodeStyleMessages } from "@/messages/code-style";

export function CreateForm({
  price,
  styleMessages,
  sampleText,
}: {
  price: string;
  styleMessages: CodeStyleMessages;
  sampleText: string;
}) {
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
      <div className="border-t border-line pt-5">
        <CodeStyleField name="style" sampleText={sampleText} t={styleMessages} note={styleMessages.sampleNote} />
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
