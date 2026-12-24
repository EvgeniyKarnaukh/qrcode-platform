"use client";

import { Icon } from "@/app/_components/icon";
import { useActionState, useState } from "react";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
import type { DomainsMessages } from "@/messages/domains";
import type { CustomDomain } from "@/modules/domains";
import { plural, type Locale } from "@/modules/i18n";
import {
  addDomainAction,
  checkDomainAction,
  removeDomainAction,
  setCodeAddress,
  setForAllAction,
  type DomainState,
} from "./actions";

const statusClass = (error: boolean) => `text-sm ${error ? "text-alert" : "text-muted"}`;

export function AddDomainForm({ t }: { t: DomainsMessages }) {
  const [state, action, pending] = useActionState<DomainState, FormData>(addDomainAction, {});
  return (
    <form action={action} noValidate className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
      <label htmlFor="domain-hostname" className="font-medium">{t.label}</label>
      <input
        id="domain-hostname"
        data-testid="domain-input"
        name="hostname"
        placeholder="go.brand.com"
        inputMode="url"
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        aria-describedby="domain-hint domain-error"
        aria-invalid={Boolean(state.error)}
        className={inputClass}
      />
      <p id="domain-hint" className="text-sm text-muted">{t.hint}</p>
      <p id="domain-error" role="status" data-testid="domain-add-status" className={statusClass(true)}>
        {state.error ? t.errors[state.error] : ""}
      </p>
      <button data-testid="domain-add" disabled={pending} className={`${buttonPrimary} self-start`}>
        {pending ? t.adding : t.add}
      </button>
    </form>
  );
}

function RecordRow({ label, value, copy, t }: { label: string; value: string; copy?: boolean; t: DomainsMessages }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-2 last:border-0">
      <dt className="w-full text-sm sm:w-24 text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 font-mono text-[15px] break-all">{value}</dd>
      {copy && (
        <button
          type="button"
          aria-label={`${t.copy}: ${label}`}
          className={buttonSecondary}
          onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true), () => {})}
        >
          {copied ? t.copied : t.copy}
        </button>
      )}
    </div>
  );
}

export function DomainCard({
  domain,
  codesText,
  locale,
  manage,
  included,
  t,
}: {
  domain: CustomDomain;
  codesText: string;
  locale: Locale;
  manage: boolean;
  included: boolean;
  t: DomainsMessages;
}) {
  const [checked, check, checking] = useActionState<DomainState, FormData>(() => checkDomainAction(domain.id), {});
  const [used, useAll, using] = useActionState<DomainState, FormData>(() => setForAllAction(domain.id), {});
  const [removed, remove, removing] = useActionState<DomainState, FormData>(() => removeDomainAction(domain.id), {});
  const busy = checking || using || removing;
  const state = domain.broken ? "broken" : domain.status;
  const good = state === "active";

  return (
    <li data-testid="domain-card" data-state={state} className="flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="min-w-0 text-lg font-semibold break-all">{domain.hostname}</h2>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${good ? "bg-evergreen-soft text-evergreen-deep" : state === "broken" ? "bg-alert-soft text-alert" : "border border-line-strong text-ink-soft"}`}>
          {t.status[state]}
        </span>
      </div>

      {state === "broken" && <p className="text-alert">{t.brokenHelp}</p>}
      {state === "issuing" && <p className="text-muted">{t.issuingHelp}</p>}
      {domain.status === "active" && <p data-testid="domain-codes" className="text-muted">{codesText}</p>}

      {!good && (
        <div className="flex flex-col gap-2">
          <h3 className="font-medium">{t.recordTitle}</h3>
          <dl className="flex flex-col">
            <RecordRow label={t.recordType} value="CNAME" t={t} />
            <RecordRow label={t.recordName} value={domain.hostname} copy t={t} />
            <RecordRow label={t.recordValue} value={domain.target} copy t={t} />
          </dl>
          <p className="text-sm text-muted">{t.recordNameHint} {t.proxyNote}</p>
        </div>
      )}

      {manage && included && domain.status !== "active" && (
        <form action={check} className="flex flex-col gap-2">
          <p className="text-sm text-muted">{t.autoCheck}</p>
          <button data-testid="domain-check" disabled={busy} className={`${buttonPrimary} self-start`}>
            {checking ? t.checking : t.check}
          </button>
          <p role="status" data-testid="domain-check-status" className={statusClass(Boolean(checked.error))}>
            {checked.error ? t.errors[checked.error] : checked.done && domain.status === "waiting_dns" ? t.notYet : ""}
          </p>
        </form>
      )}

      {manage && included && good && (
        <form action={useAll} className="flex flex-col gap-2">
          <button data-testid="domain-use-all" disabled={busy} className={`${buttonSecondary} self-start`}>{t.useAll}</button>
          <p role="status" data-testid="domain-use-all-status" className={statusClass(Boolean(used.error))}>
            {used.error ? t.errors[used.error] : used.done ? plural(locale, used.changed ?? 0, t.changed) : ""}
          </p>
        </form>
      )}

      {manage && (
        <details className="border-t border-line pt-3">
          <summary data-testid="domain-remove-open" className="cursor-pointer py-1 font-medium">{t.remove}</summary>
          <form action={remove} className="mt-3 flex flex-col gap-3">
            {domain.status !== "waiting_dns" && (
              <label className="flex items-start gap-3">
                <input type="checkbox" required data-testid="domain-remove-confirm" className="mt-1 size-5 shrink-0" />
                <span>{t.removeConfirm}</span>
              </label>
            )}
            <button data-testid="domain-remove" disabled={busy} className={`${buttonSecondary} self-start`}>{t.remove}</button>
            <p role="status" data-testid="domain-remove-status" className={statusClass(true)}>{removed.error ? t.errors[removed.error] : ""}</p>
          </form>
        </details>
      )}
    </li>
  );
}

/** Works on every plan: going back to ltqr.net is never locked. */
export function ResetAddresses({ locale, t }: { locale: Locale; t: DomainsMessages }) {
  const [state, action, pending] = useActionState<DomainState, FormData>(() => setForAllAction(null), {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <button data-testid="domain-reset-all" disabled={pending} className={`${buttonSecondary} self-start`}>{t.useOwn}</button>
      <p role="status" className={statusClass(Boolean(state.error))}>
        {state.error ? t.errors[state.error] : state.done ? plural(locale, state.changed ?? 0, t.changed) : ""}
      </p>
    </form>
  );
}

/** On a code card: which address its picture carries. */
export function CodeAddress({ codeId, current, hosts, t, saveText }: { codeId: string; current: string | null; hosts: string[]; t: DomainsMessages; saveText: string }) {
  const [state, action, pending] = useActionState<DomainState, FormData>(setCodeAddress.bind(null, codeId), {});
  const options = current && !hosts.includes(current) ? [current, ...hosts] : hosts;
  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor={`a-${codeId}`} className="text-sm font-medium">{t.addressLabel}</label>
      <select key={current ?? ""} id={`a-${codeId}`} data-testid="code-address" name="linkHost" defaultValue={current ?? ""} className={`${inputClass} min-w-0 min-h-12!`}>
        <option value="">ltqr.net</option>
        {options.map((host) => <option key={host} value={host}>{host}</option>)}
      </select>
      <p role="status" data-testid="code-address-status" className={statusClass(Boolean(state.error))}>
        {state.error ? t.errors[state.error] : state.done ? t.addressSaved : t.addressHelp}
      </p>
      <button data-testid="code-address-save" disabled={pending} className={`${buttonSecondary} gap-2`} aria-label={t.addressSave}><Icon name="save" />{saveText}</button>
    </form>
  );
}
