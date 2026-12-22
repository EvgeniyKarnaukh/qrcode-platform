"use client";

import { useActionState } from "react";
import { formatParts } from "@/modules/i18n";
import type { LoginMessages } from "@/messages/login";
import { requestSignInLink, type LoginState } from "./actions";
import { buttonPrimary, inputClass } from "@/app/_components/chrome-classes";

export function LoginForm({ t, email, next }: { t: LoginMessages["form"]; email?: string; next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestSignInLink, {});
  if (state.sentTo) {
    return (
      <div data-testid="login-sent" role="status" className="flex flex-col gap-2">
        <strong className="text-lg">{t.sentTitle}</strong>
        <p className="text-muted">
          {formatParts(t.sentBody, {
            email: (
              <strong key="email" className="text-ink">
                {state.sentTo}
              </strong>
            ),
          })}
        </p>
      </div>
    );
  }
  const error = state.error ? t.errors[state.error] : undefined;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next ?? "/dashboard"} />
      <label htmlFor="email" className="text-sm font-medium">
        {t.email}
      </label>
      <input
        id="email"
        data-testid="login-email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email ?? email}
        aria-invalid={Boolean(error)}
        aria-describedby="email-help"
        className={inputClass}
      />
      <span id="email-help" role="status" className={`text-sm ${error ? "text-alert" : "text-muted"}`}>
        {error ?? t.help}
      </span>
      <button data-testid="login-submit" type="submit" disabled={pending} className={buttonPrimary}>
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}
