"use client";

import { useActionState } from "react";
import { requestSignInLink, type LoginState } from "./actions";
import { buttonPrimary, inputClass } from "../_components/site-chrome";

export function LoginForm({ email, next }: { email?: string; next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestSignInLink, {});
  if (state.sentTo) {
    return (
      <div role="status" className="flex flex-col gap-2">
        <strong className="text-lg">Check your inbox</strong>
        <p className="text-muted">
          We sent a sign-in link to <strong className="text-ink">{state.sentTo}</strong>. Open it on this device. It
          works once and expires in one hour.
        </p>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next ?? "/dashboard"} />
      <label htmlFor="email" className="text-sm font-medium">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email ?? email}
        aria-invalid={Boolean(state.error)}
        aria-describedby="email-help"
        className={inputClass}
      />
      <span id="email-help" role="status" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>
        {state.error ?? "Use the email you paid with. No password needed."}
      </span>
      <button type="submit" disabled={pending} className={buttonPrimary}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
