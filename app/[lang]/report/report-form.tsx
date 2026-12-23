"use client";

import { useActionState } from "react";
import { REPORT_CATEGORIES } from "@/modules/safety";
import type { ReportMessages } from "@/messages/report";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
import { sendReport, type ReportState } from "./actions";

export function ReportForm({
  t,
  againHref,
  initialCode,
}: {
  t: ReportMessages["form"];
  againHref: string;
  initialCode?: string;
}) {
  const [state, action, pending] = useActionState<ReportState, FormData>(sendReport, { status: "idle" });

  if (state.status === "done") {
    return (
      <div role="status" className="flex flex-col items-start gap-3">
        <h2 className="text-xl font-semibold">{t.doneTitle}</h2>
        <p>{state.autoPaused ? t.donePaused : t.doneText}</p>
        <a href={againHref} className={buttonSecondary}>
          {t.another}
        </a>
      </div>
    );
  }

  const values = state.status === "error" ? state.values : { code: initialCode ?? "" };
  const error = state.status === "error" ? t.errors[state.error] : null;
  const codeError = state.status === "error" && ["code-missing", "code-invalid", "unknown-code"].includes(state.error);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="code" className="text-sm font-medium">
          {t.codeLabel}
        </label>
        <input
          id="code"
          name="code"
          required
          autoCapitalize="characters"
          placeholder={t.codePlaceholder}
          defaultValue={values.code}
          aria-invalid={codeError}
          aria-describedby="code-help"
          className={`${inputClass} font-mono`}
        />
        <span id="code-help" className="text-sm text-muted">
          {t.codeHelp}
        </span>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{t.categoryLabel}</legend>
        {REPORT_CATEGORIES.map((c) => (
          <label key={c} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-control border border-line bg-surface px-4 py-2">
            <input
              type="radio"
              name="category"
              value={c}
              defaultChecked={(values.category ?? "phishing") === c}
              className="size-5 flex-none accent-evergreen"
            />
            <span>{t.categories[c]}</span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="details" className="text-sm font-medium">
          {t.detailsLabel}
        </label>
        <textarea
          id="details"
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
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={values.email} className={inputClass} />
        <span className="text-sm text-muted">{t.emailHelp}</span>
      </div>

      <div aria-hidden="true" className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {error ? (
        <p role="alert" className="rounded-control bg-alert-soft px-4 py-3 text-alert">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={buttonPrimary}>
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}
