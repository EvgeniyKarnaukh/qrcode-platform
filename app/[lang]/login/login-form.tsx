"use client";

import { useActionState, useEffect, useRef } from "react";
import { formatParts, relocalize, type Locale } from "@/modules/i18n";
import { useQueryParam } from "@/app/_lib/use-query";
import type { LoginMessages } from "@/messages/login";
import { requestSignInLink, type LoginState } from "./actions";
import { buttonPrimary, inputClass } from "@/app/_components/chrome-classes";

export function LoginForm({ t, linkExpired, locale }: { t: LoginMessages["form"]; linkExpired: string; locale: Locale }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestSignInLink, {});
  const email = useQueryParam("email");
  const expired = useQueryParam("error") !== null;
  // Only a wish: requestSignInLink accepts same-site paths and nothing else.
  const next = relocalize(locale, useQueryParam("next") ?? "/dashboard");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Never over what the visitor has already typed.
    if (email && input.current && !input.current.value) input.current.value = email;
  }, [email]);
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
      {expired ? (
        <p role="alert" data-testid="login-expired" className="rounded-control bg-alert-soft px-4 py-3">
          {linkExpired}
        </p>
      ) : null}
      <input type="hidden" name="next" data-testid="login-next" value={next} />
      <label htmlFor="email" className="text-sm font-medium">
        {t.email}
      </label>
      <input
        ref={input}
        id="email"
        data-testid="login-email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email}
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
