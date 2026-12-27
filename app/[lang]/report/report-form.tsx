"use client";

import { useActionState, useEffect, useRef } from "react";
import { REPORT_CATEGORIES } from "@/modules/safety";
import type { ReportMessages } from "@/messages/report";
import { buttonPrimary, accountQuiet, inputClass, narrowHeading } from "@/app/_components/chrome-classes";
import { useQueryParam } from "@/app/_lib/use-query";
import { Icon } from "@/app/_components/icon";
import { sendReport, type ReportState } from "./actions";

export function ReportForm({
  t: text,
  againHref,
}: {
  t: ReportMessages;
  againHref: string;
}) {
  const t = text.form;
  const [state, action, pending] = useActionState<ReportState, FormData>(sendReport, { status: "idle" }, againHref);
  const optional = useRef<HTMLDetailsElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const values = state.status === "error" ? state.values : {};
  // A link may bring the code along: /report?code=ABC123. Never over what the visitor has typed.
  const linkedCode = useQueryParam("code");
  const error = state.status === "error" ? t.errors[state.error] : null;
  const codeError = state.status === "error" && ["code-missing", "code-invalid", "unknown-code"].includes(state.error);
  const emailError = state.status === "error" && state.error === "email-invalid";
  const detailsError = state.status === "error" && state.error === "details-too-long";
  const showOptional = Boolean(values.details || values.email || emailError || detailsError);
  useEffect(() => {
    const field = form.current?.querySelector<HTMLInputElement>('[name="code"]');
    if (linkedCode && field && !field.value) field.value = linkedCode.slice(0, 120);
  }, [linkedCode]);
  useEffect(() => {
    if (state.status !== "error") return;
    if (showOptional && optional.current) optional.current.open = true;
    const field = codeError ? "code" : emailError ? "email" : detailsError ? "details" : state.error === "category" ? "category" : null;
    if (field) form.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    else form.current?.querySelector<HTMLElement>('[role="alert"]')?.focus();
  }, [state, codeError, emailError, detailsError, showOptional]);

  const tip = <p className="flex items-start gap-3 rounded-2xl bg-alert-soft p-4 text-left text-[15px] text-ink"><Icon name="warning" className="text-alert" />{text.safetyTip}</p>;

  if (state.status === "done") {
    return (
      <div role="status" data-testid="report-done" className="flex flex-col items-center gap-5 text-center">
        <span className="flex size-[88px] items-center justify-center rounded-full bg-evergreen-soft text-evergreen"><Icon name="check" className="size-10" /></span>
        <h1 className={narrowHeading}>{t.doneTitle}</h1>
        <p className="text-lg text-muted">{state.autoPaused ? t.donePaused : t.doneText}</p>
        {tip}
        <a href={againHref} className={accountQuiet}>{t.another}</a>
      </div>
    );
  }

  return (
    <form ref={form} action={action} className="flex flex-col gap-5" noValidate>
      <h1 className={narrowHeading}>{text.title}</h1>
      <p className="text-lg text-muted">{text.lead}</p>
      {tip}
      <div className="flex flex-col gap-2">
        <label htmlFor="code" className="text-sm font-medium">
          {t.codeLabel}
        </label>
        <input
          id="code"
          data-testid="report-code"
          name="code"
          required
          autoCapitalize="characters"
          placeholder={t.codePlaceholder}
          defaultValue={values.code}
          aria-invalid={codeError}
          aria-describedby={codeError ? "code-help report-error" : "code-help"}
          className={`${inputClass} font-mono`}
        />
        <span id="code-help" className="text-sm text-muted">
          {t.codeHelp}
        </span>
      </div>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium">{t.categoryLabel}</legend>
        <div className="overflow-hidden rounded-control border border-line divide-y divide-line">
          {REPORT_CATEGORIES.map((c) => (
            <label key={c} className="flex min-h-14 cursor-pointer items-center gap-3 bg-surface px-4 py-2 has-[:checked]:bg-[#f2faf8]">
              <input
                type="radio"
                data-testid={`report-category-${c}`}
                name="category"
                value={c}
                defaultChecked={(values.category ?? "phishing") === c}
                className="size-5 flex-none accent-evergreen"
              />
              <span>{t.categories[c]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <details ref={optional} open={showOptional} data-testid="report-optional" className="public-details border-y border-line">
        <summary data-testid="report-more" className="flex min-h-14 cursor-pointer items-center gap-2 py-2">
          <span className="min-w-0 flex-1 font-medium">{t.more}</span><span className="text-sm text-muted">{t.optional}</span><Icon name="chevron-down" className="details-chevron text-muted" />
        </summary>
        <div className="flex flex-col gap-4 pb-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="details" className="text-sm font-medium">
              {t.detailsLabel}
            </label>
            <textarea
              id="details"
              data-testid="report-details"
              aria-invalid={detailsError}
              aria-describedby={detailsError ? "report-error" : undefined}
              name="details"
              rows={4}
              maxLength={2000}
              placeholder={t.detailsPlaceholder}
              defaultValue={values.details}
              className={`${inputClass} py-3`}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">
              {t.emailLabel}
            </label>
            <input id="email" data-testid="report-email" aria-invalid={emailError} aria-describedby={emailError ? "report-email-help report-error" : "report-email-help"} name="email" type="email" autoComplete="email" defaultValue={values.email} className={inputClass} />
            <span id="report-email-help" className="text-sm text-muted">{t.emailHelp}</span>
          </div>

        </div>
      </details>

      <div aria-hidden="true" className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {error ? (
        <p role="alert" id="report-error" data-testid="report-error" tabIndex={-1} className="rounded-control bg-alert-soft px-4 py-3 text-alert">
          {error}
        </p>
      ) : null}

      <button data-testid="report-submit" type="submit" disabled={pending} className={`${buttonPrimary} min-h-14 w-full`}>
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}
