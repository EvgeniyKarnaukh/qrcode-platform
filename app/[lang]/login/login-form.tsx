"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { formatParts, relocalize, type Locale } from "@/modules/i18n";
import { useQueryParam } from "@/app/_lib/use-query";
import type { LoginMessages } from "@/messages/login";
import { requestSignInLink, type LoginState } from "./actions";
import { accountPrimary, accountQuiet, inputClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";

type Props = { t: LoginMessages["form"]; title: string; intro: string; linkExpired: string; locale: Locale; mark: ReactNode };
const heading = "font-display text-[38px] font-semibold leading-[1.08] tracking-[-.02em] text-balance sm:text-[44px] [overflow-wrap:anywhere]";

export function LoginForm(props: Props) {
  const [attempt, setAttempt] = useState(0);
  return <Fields key={attempt} {...props} reset={attempt > 0} onAgain={() => setAttempt(value => value + 1)} />;
}

function Fields({ t, title, intro, linkExpired, locale, mark, reset, onAgain }: Props & { reset: boolean; onAgain: () => void }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestSignInLink, {});
  const email = useQueryParam("email");
  const expired = useQueryParam("error") !== null;
  const next = relocalize(locale, useQueryParam("next") ?? "/dashboard");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!reset && email && input.current && !input.current.value) input.current.value = email;
  }, [email, reset]);
  useEffect(() => {
    if (reset) input.current?.focus();
  }, [reset]);
  if (state.sentTo) {
    return (
      <div className="flex flex-col items-center gap-[26px] text-center">
        <div data-testid="login-sent" role="status" className="flex flex-col items-center gap-[18px] [overflow-wrap:anywhere]">
          <div className="flex size-[88px] items-center justify-center rounded-full bg-evergreen-soft text-evergreen">
            <Icon name="mail" className="size-10" />
          </div>
          <div className="flex flex-col gap-3">
            <h1 className={heading}>{t.sentTitle}</h1>
            <p className="text-[17px] text-muted">{formatParts(t.sentBody, {
              email: <strong key="email" className="font-semibold text-ink">{state.sentTo}</strong>,
            })}</p>
            <p className="text-[15px] text-muted text-balance">{t.sentNote}</p>
          </div>
        </div>
        <button type="button" className={accountQuiet} data-testid="login-again" onClick={onAgain}>{t.otherEmail}</button>
      </div>
    );
  }
  const error = state.error ? t.errors[state.error] : undefined;
  return (
    <div className="flex flex-col gap-[26px]">
      <header className="flex flex-col items-center gap-[18px] text-center">
        {mark}
        <div className="flex flex-col gap-2.5">
          <h1 className={heading}>{title}</h1>
          <p className="text-[17px] text-muted">{intro}</p>
        </div>
      </header>
      <form action={action} className="flex flex-col gap-3.5" noValidate>
        {expired && !reset ? <p role="alert" data-testid="login-expired" className="rounded-[14px] bg-alert-soft px-4 py-3.5">{linkExpired}</p> : null}
        <input type="hidden" name="next" data-testid="login-next" value={next} />
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="font-medium">{t.email}</label>
          <input ref={input} id="email" data-testid="login-email" name="email" type="email"
            autoComplete="email" required defaultValue={state.email}
            aria-invalid={Boolean(error)} aria-describedby="email-help" className={inputClass} />
          {error && <span id="email-help" role="status" className="text-[15px] text-alert">{error}</span>}
        </div>
        <button data-testid="login-submit" type="submit" disabled={pending} className={`${accountPrimary} min-h-14 w-full`}>
          {pending ? t.sending : t.submit}
        </button>
        {!error && <p id="email-help" className="text-center text-[15px] text-muted">{t.help}</p>}
      </form>
    </div>
  );
}
