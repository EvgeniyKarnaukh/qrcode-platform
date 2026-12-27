"use client";

import { useActionState, useState } from "react";
import { INVOICE_LIMITS, parseEuros, splitVat, VAT_RATE_PERCENT } from "@/modules/billing";
import { format, formatPrice } from "@/modules/i18n";
import type { AdminInvoiceMessages } from "@/messages/admin-invoices";
import { accountField, accountPrimary } from "@/app/_components/chrome-classes";
import { createInvoiceAction, type InvoiceFormState } from "./actions";



export function InvoiceForm({ id, today, dueOn, t, groups }: { id: string; today: string; dueOn: string; t: AdminInvoiceMessages["form"]; groups: AdminInvoiceMessages["groups"] }) {
  const [state, action, pending] = useActionState<InvoiceFormState, FormData>(createInvoiceAction, {
    error: null,
    values: { country: "IE", dueOn },
  });
  const [amount, setAmount] = useState("");
  const total = parseEuros(amount);
  const money = (cents: number) => formatPrice("en", cents, "EUR");
  const split = total === null ? null : splitVat(total);

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="flex flex-col gap-1 text-sm font-medium">
      <span>
        {label}
        {props.required === false ? <span className="font-normal text-muted"> ({t.optional})</span> : null}
      </span>
      <input key={state.error ? state.values[name] : name} name={name} required maxLength={200} defaultValue={state.values[name]} className={accountField} data-testid={`invoice-${name}`} {...props} />
    </label>
  );

  return (
    <form action={action} className="flex max-w-[560px] flex-col gap-5" data-testid="invoice-form">
      <input type="hidden" name="id" value={state.values.id ?? id} />
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">{groups.customer}</h2>
        {field("name", t.name)}
        {field("email", t.email, { type: "email", maxLength: 254 })}
        {field("taxId", t.taxId, { required: false, maxLength: 50 })}
        {field("reference", t.reference, { required: false, maxLength: 100 })}
        <h2 className="text-xl font-semibold">{groups.address}</h2>
        {field("line1", t.line1)}
        {field("line2", t.line2, { required: false })}
        {field("city", t.city)}
        {field("postalCode", t.postalCode, { required: false })}
        {field("country", t.country, { maxLength: 2, pattern: "[A-Za-z]{2}" })}
        <h2 className="text-xl font-semibold">{groups.invoice}</h2>
        {field("codes", t.codes, { type: "number", min: INVOICE_LIMITS.minCodes, max: INVOICE_LIMITS.maxCodes, step: 1 })}
        {field("total", t.amount, { inputMode: "decimal", onChange: (e) => setAmount(e.target.value) })}
      </div>
      <p aria-live="polite" className="min-h-6 font-medium tabular-nums" data-testid="invoice-split">
        {split && total !== null
          ? format(t.split, { net: money(split.net), vat: money(split.vat), rate: VAT_RATE_PERCENT, total: money(total) })
          : null}
      </p>
      {field("dueOn", t.dueOn, { type: "date", min: today })}
      <p className="text-sm text-muted">{t.abroad}</p>
      {state.error ? (
        <p role="alert" data-testid="invoice-error" className="rounded-control bg-alert-soft px-4 py-3 font-medium text-alert">
          {t.errors[state.error]}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={`${accountPrimary} self-start`} data-testid="invoice-submit">
        {t.submit}
      </button>
    </form>
  );
}
