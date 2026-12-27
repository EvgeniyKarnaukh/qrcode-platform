"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { CancelMessages } from "@/messages/cancel";
import { accountDanger, accountField, accountPrimary, accountQuiet } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import type { PortalState } from "../billing-actions";
import type { CancelState } from "./actions";
import { planRow } from "./row-class";

/** A row that opens Stripe's billing portal, where the plan and the card are changed. */
export function PortalRow({ label, opening, errors, action, testId }: {
  label: string; opening: string; errors: Record<NonNullable<PortalState["error"]>, string>; testId: string;
  action: (prev: PortalState, form: FormData) => Promise<PortalState>;
}) {
  const [state, submit, pending] = useActionState<PortalState, FormData>(action, {});
  return <form action={submit}>
    <button type="submit" data-testid={testId} disabled={pending} className={planRow}>{pending ? opening : label}<Icon name="chevron-right" className="text-muted" /></button>
    {state.error && <p role="alert" className="pb-3 text-alert">{errors[state.error]}</p>}
  </form>;
}

export function KeepPlanButton({ label, failed, action }: { label: string; failed: string; action: (prev: { failed?: boolean }) => Promise<{ failed?: boolean }> }) {
  const [state, submit, pending] = useActionState(action, {});
  return <form action={submit} className="flex flex-col gap-2 sm:items-start">
    <button type="submit" data-testid="keep-plan" disabled={pending} className={`${accountPrimary} min-h-14`}>{label}</button>
    {state.failed && <p role="alert" className="text-alert">{failed}</p>}
  </form>;
}

/** The statement: who cancels and where the confirmation goes, with the second button the law asks for. */
export function ConfirmCancellation({ t, confirm, email, expectedRefund, keep, action }: {
  t: Pick<CancelMessages, "form" | "sending">;
  /** The words of the second button. */
  confirm: string;
  /** Asks who cancels and where the confirmation goes, as the law does for the 14 days. Ending a plan needs only the button. */
  email?: string;
  expectedRefund?: number;
  keep: { href: string; label: string };
  action: (prev: CancelState, form: FormData) => Promise<CancelState>;
}) {
  const [state, submit, pending] = useActionState<CancelState, FormData>(action, {});
  const alert = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) alert.current?.focus(); }, [state]);
  const field = (name: "name" | "email", label: string, input: ReactNode) => <div className="flex flex-col gap-2">
    <label htmlFor={`cancel-${name}`} className="font-medium">{label}</label>{input}
  </div>;
  const bad = (name: "name" | "email") => state.error === name || undefined;
  return <form action={submit} noValidate className="mt-6 flex flex-1 flex-col gap-5 sm:max-w-[480px] sm:flex-none">
    {email !== undefined && <>{field("name", t.form.name, <input id="cancel-name" name="name" autoComplete="name" required maxLength={100} defaultValue={state.values?.name ?? ""} data-testid="cancel-name"
      aria-invalid={bad("name")} aria-describedby={bad("name") && "cancel-error"} className={accountField} />)}
    {field("email", t.form.sendTo, <input id="cancel-email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email ?? email} data-testid="cancel-email"
      aria-invalid={bad("email")} aria-describedby={bad("email") && "cancel-error"} className={accountField} />)}</>}
    {expectedRefund !== undefined && <input type="hidden" name="refund" value={expectedRefund} />}
    {state.error && <p id="cancel-error" ref={alert} tabIndex={-1} role="alert" data-testid="cancel-error" className="text-alert outline-none">{t.form.errors[state.error]}</p>}
    <div className="mt-auto flex flex-col gap-2.5 pt-3 sm:mt-0 sm:flex-row">
      <button type="submit" data-testid="confirm-cancellation" disabled={pending} className={`${accountDanger} min-h-14`}>{pending ? t.sending : confirm}</button>
      <Link href={keep.href} data-testid="cancel-keep" className={`${accountQuiet} min-h-14`}>{keep.label}</Link>
    </div>
  </form>;
}
