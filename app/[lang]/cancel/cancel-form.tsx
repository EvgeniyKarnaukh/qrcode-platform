"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { CANCEL_CONTRACTS } from "@/modules/billing";
import { formatParts } from "@/modules/i18n";
import type { CancelMessages } from "@/messages/cancel";
import { accountDanger, accountField, accountHeading, accountPrimary, accountQuiet } from "@/app/_components/chrome-classes";
import { sendCancellation, type RequestState, type RequestValues } from "./actions";

const empty: RequestValues = { name: "", email: "", contract: "", receipt: "" };
const formClass = "flex flex-1 flex-col sm:max-w-[480px] sm:flex-none";
const buttons = "mt-auto flex flex-col gap-2.5 pt-8 sm:mt-0 sm:flex-row";

export function CancelForm({ t, homeHref, picture }: {
  t: Pick<CancelMessages, "public" | "form" | "confirm" | "sending" | "sentTo">; homeHref: string; picture: ReactNode;
}) {
  const [state, action, pending] = useActionState<RequestState, FormData>(sendCancellation, { step: "form", values: empty });
  const p = t.public;
  const heading = useRef<HTMLHeadingElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  const first = useRef(true);
  // Each step is a new screen: tell screen readers and start at its top.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (state.step === "form" && state.error) alert.current?.focus();
    else { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }, [state]);

  if (state.step === "done") return <div data-testid="cancel-received" className="flex flex-1 flex-col items-center justify-center gap-4 text-center [overflow-wrap:anywhere]">
    {picture}
    <h1 ref={heading} tabIndex={-1} className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-.02em] text-balance outline-none sm:text-[52px]">{p.gotTitle}</h1>
    <p className="text-[17px] text-muted">{state.when}</p>
    <p className="max-w-[400px]">{p.gotText}</p>
    {state.email && <p className="max-w-[400px]">{formatParts(t.sentTo, { email: <strong key="email">{state.email}</strong> })}</p>}
    <Link href={homeHref} className={`${accountPrimary} min-h-14 w-full max-w-[400px] sm:w-auto sm:min-w-[260px]`}>{p.home}</Link>
  </div>;

  const { values } = state;
  if (state.step === "check") {
    const contract = CANCEL_CONTRACTS.find((c) => c === values.contract) ?? "other";
    const facts = [[p.contract, p.contracts[contract]], [p.name, values.name], [p.goesTo, values.email], ...(values.receipt ? [[p.receipt, values.receipt]] : [])];
    return <form key="check" action={action} className={formClass}>
      <h1 ref={heading} tabIndex={-1} className={`${accountHeading} outline-none`}>{p.checkTitle}</h1>
      <dl data-testid="cancel-check" className="mt-6 divide-y divide-line border-y border-line">
        {facts.map(([label, value]) => <div key={label} className="flex flex-col-reverse py-3.5 [overflow-wrap:anywhere]"><dt className="text-[15px] text-muted">{label}</dt><dd className="text-[17px] font-medium">{value}</dd></div>)}
      </dl>
      <p className="mt-5">{p.codesNote}</p>
      {Object.entries(values).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <div className={buttons}>
        <button type="submit" name="intent" value="confirm" data-testid="confirm-cancellation" disabled={pending} className={`${accountDanger} min-h-14`}>{pending ? t.sending : t.confirm}</button>
        <button type="submit" name="intent" value="back" disabled={pending} className={`${accountQuiet} min-h-14`}>{p.back}</button>
      </div>
    </form>;
  }

  const { error } = state;
  const invalid = (name: string) => (error === name ? { "aria-invalid": true, "aria-describedby": "cancel-error" } : {});
  const label = "flex flex-col gap-2 font-medium";
  return <form key="form" action={action} noValidate className={formClass}>
    <h1 ref={heading} tabIndex={-1} className={`${accountHeading} outline-none`}>{p.title}</h1>
    <p className="mt-2 text-[17px] text-muted">{p.lead}</p>
    <div className="mt-6 flex flex-col gap-5">
      <label className={label}>{t.form.name}
        <input name="name" autoComplete="name" required maxLength={100} defaultValue={values.name} data-testid="cancel-name" {...invalid("name")} className={`${accountField} font-normal`} /></label>
      <label className={label}>{p.email}
        <input name="email" type="email" autoComplete="email" required defaultValue={values.email} data-testid="cancel-email" {...invalid("email")} className={`${accountField} font-normal`} /></label>
      <label className={label}>{p.what}
        <select key={values.contract} name="contract" required defaultValue={values.contract} data-testid="cancel-what" {...invalid("contract")} className={`${accountField} font-normal`}>
          <option value="" disabled>{p.choose}</option>
          {CANCEL_CONTRACTS.map((c) => <option key={c} value={c}>{p.contracts[c]}</option>)}
        </select></label>
      <label className={label}><span>{p.receipt} <span className="font-normal text-muted">{p.receiptHint}</span></span>
        <input name="receipt" autoComplete="off" maxLength={60} defaultValue={values.receipt} className={`${accountField} font-normal`} /></label>
      <div aria-hidden="true" className="hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {error && <p id="cancel-error" ref={alert} tabIndex={-1} role="alert" data-testid="cancel-error" className="text-alert outline-none">{t.form.errors[error]}</p>}
    </div>
    <div className={buttons}>
      <button type="submit" name="intent" value="check" data-testid="cancel-continue" disabled={pending} className={`${accountPrimary} min-h-14 sm:min-w-[200px]`}>{p.continue}</button>
    </div>
  </form>;
}
