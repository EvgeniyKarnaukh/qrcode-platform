"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent, type RefObject, type ReactNode } from "react";
import { Icon } from "@/app/_components/icon";
import { accountDanger, accountField, accountHeading, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";
import { Sheet } from "@/app/_components/account/sheet";
import type { DomainsMessages as Copy } from "@/messages/domains";
import type { CustomDomain } from "@/modules/domains";
import { format, plural, type Locale } from "@/modules/i18n";
import { createMatrix, matrixToPath, QUIET_ZONE } from "@/modules/qr-render";
import { addDomainAction, checkDomainAction, removeDomainAction, setForAllAction, type DomainState } from "./actions";

const quietAction = "min-h-11 cursor-pointer py-2 text-[15px] font-medium text-muted hover:text-ink disabled:opacity-50";
const pair = "grid grid-cols-2 gap-2.5 [&>button]:min-w-0 [&>button]:px-3 [&>button]:[overflow-wrap:anywhere]";

function useDomainAction(t: Copy) {
  const [busy, transition] = useTransition();
  const running = useRef(false);
  const [result, setResult] = useState<DomainState>({});
  function run(action: () => Promise<DomainState>, saved?: () => void) {
    if (running.current) return;
    running.current = true;
    setResult({});
    transition(async () => {
      try {
        const response = await action();
        setResult(response);
        if (response.done) saved?.();
      } catch {
        setResult({ error: "failed" });
      } finally {
        running.current = false;
      }
    });
  }
  return { busy, result, error: result.error ? t.errors[result.error] : "", run };
}

function DomainInput({ t, closeText, opener, onClose }: {
  t: Copy; closeText?: string; opener?: RefObject<HTMLElement | null>; onClose?: () => void;
}) {
  const [hostname, setHostname] = useState("");
  const { busy, error, run } = useDomainAction(t);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(() => addDomainAction({}, form), onClose);
  };
  const form = <form onSubmit={submit} noValidate className={onClose ? "flex w-full flex-col gap-[18px]" : "w-full max-w-[520px]"}>
    <div className={`flex flex-col gap-2.5 ${onClose ? "" : "sm:flex-row sm:items-start"}`}>
      <div className="min-w-0 flex-1">
        <label htmlFor="domain-hostname" className="sr-only">{t.label}</label>
        <input id="domain-hostname" data-testid="domain-input" name="hostname" value={hostname} onChange={event => setHostname(event.target.value)}
          placeholder="go.yourbrand.com" inputMode="url" autoCapitalize="none" autoComplete="off" spellCheck={false}
          aria-describedby="domain-error" aria-invalid={Boolean(error)} className={`${accountField} ${onClose ? "" : "text-center sm:text-left"} ${error ? "border-alert" : ""}`} />
        <p id="domain-error" role="alert" data-testid="domain-add-status" className="mt-2 text-left text-[15px] text-alert empty:mt-0">{error}</p>
      </div>
      {!onClose && <button data-testid="domain-add" data-account-main-button disabled={busy} className={`${accountPrimary} min-h-14`}>{busy ? t.adding : t.connect}</button>}
    </div>
    {onClose && <div className={pair}>
      <button data-testid="domain-add" disabled={busy} className={accountPrimary}>{busy ? t.adding : t.connect}</button>
      <button type="button" disabled={busy} className={accountQuiet} onClick={onClose}>{closeText}</button>
    </div>}
  </form>;
  return onClose ? <Sheet open onClose={onClose} busy={busy} opener={opener} label={t.add} testId="domain-add-sheet">
    <h2 className={accountSheetHeading}>{t.add}</h2>{form}
  </Sheet> : form;
}

export function AddAnother({ t, closeText, main = false }: { t: Copy; closeText: string; main?: boolean }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  return <>
    <button type="button" data-testid="domain-another" data-account-main-button={main ? "" : undefined}
      className={main ? accountPrimary : quietAction} onClick={event => { opener.current = event.currentTarget; setOpen(true); }}>{t.addAnother}</button>
    {open && <DomainInput t={t} closeText={closeText} opener={opener} onClose={() => setOpen(false)} />}
  </>;
}

export function DomainPromise({ t }: { t: Copy }) {
  return <p data-testid="domains-promise" className="max-w-[560px] text-[15px] leading-relaxed text-muted">{t.promise}</p>;
}

export function DomainStart({ t, logo, manage }: { t: Copy; logo: ReactNode; manage: boolean }) {
  return <div className="flex min-h-[calc(100dvh-112px)] sm:min-h-[calc(100dvh-184px)] flex-col items-center text-center">
    <div className="flex w-full flex-1 flex-col items-center justify-center gap-6 pb-10">
      <div className="[&>svg]:size-24 sm:[&>svg]:size-28">{logo}</div>
      <h1 className="max-w-[520px] text-balance font-display text-[40px] font-semibold leading-[1.08] tracking-[-.02em] [overflow-wrap:anywhere] sm:text-[52px]" tabIndex={-1} data-account-fallback>{t.startTitle}</h1>
      <p className="max-w-[420px] text-[17px] text-muted">{t.startText}</p>
      {manage ? <DomainInput t={t} /> : <p className="text-muted">{t.readOnly}</p>}
    </div>
    <DomainPromise t={t} />
  </div>;
}

function RecordRow({ label, value, copy, t, testId }: { label: string; value: string; copy?: boolean; t: Copy; testId?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return <div className="flex min-h-[72px] flex-col justify-center border-b border-line py-2">
    <dt className="text-sm text-muted">{label}</dt>
    <dd className="flex items-center gap-3">
      <span data-testid={testId} className="min-w-0 flex-1 text-[17px] font-medium [overflow-wrap:anywhere]">{value}</span>
    {copy && <button data-testid={testId ? `${testId}-copy` : undefined} type="button" aria-label={`${copied ? t.copied : t.copy}: ${label}`} className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 px-2 text-[15px] font-semibold text-evergreen"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), 2000);
        } catch { /* Leave the value visible for manual copying. */ }
      }}><Icon name="copy" /><span aria-live="polite">{copied ? t.copied : t.copy}</span></button>}
    </dd>
  </div>;
}

export function ResetAddresses({ locale, t, show }: { locale: Locale; t: Copy; show: boolean }) {
  const { busy, error, result, run } = useDomainAction(t);
  if (!show && !result.done && !error) return null;
  return <div className="min-w-0">
    {show && <button type="button" data-testid="domain-reset-all" disabled={busy} className={quietAction} onClick={() => run(() => setForAllAction(null))}>{t.useOwn}</button>}
    <p role="status" className={`text-[15px] ${error ? "text-alert" : "text-muted"}`}>{error || (result.done ? plural(locale, result.changed ?? 0, t.changed) : "")}</p>
  </div>;
}

function Disconnect({ domain, t }: { domain: CustomDomain; t: Copy }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  return <>
    <button type="button" data-testid="domain-remove-open" className={quietAction} onClick={event => { opener.current = event.currentTarget; setOpen(true); }}>{t.remove}</button>
    {open && <DisconnectSheet domain={domain} t={t} opener={opener} close={() => setOpen(false)} />}
  </>;
}

function DisconnectSheet({ domain, t, opener, close }: { domain: CustomDomain; t: Copy; opener: RefObject<HTMLElement | null>; close: () => void }) {
  const { busy, error, run } = useDomainAction(t);
  const title = format(t.removeTitle, { host: domain.hostname });
  return <Sheet open onClose={close} label={title} busy={busy} opener={opener} testId="domain-remove-sheet">
    <h2 className={accountSheetHeading}>{title}</h2>
    {domain.status !== "waiting_dns" && <p className="text-muted">{t.removeText}</p>}
    <p role="alert" data-testid="domain-remove-status" className="text-alert empty:hidden">{error}</p>
    <div className={pair}>
      <button type="button" data-testid="domain-remove" disabled={busy} className={accountDanger} onClick={() => run(() => removeDomainAction(domain.id), close)}>{t.remove}</button>
      <button type="button" data-sheet-focus data-testid="domain-remove-keep" disabled={busy} className={accountQuiet} onClick={close}>{t.keep}</button>
    </div>
  </Sheet>;
}

function HostPicture({ host }: { host: string }) {
  const matrix = createMatrix(`https://${host}`, "Q");
  const side = matrix.size + 2 * QUIET_ZONE;
  return <svg aria-hidden="true" viewBox={`0 0 ${side} ${side}`} className="size-[196px] shrink-0 sm:size-[220px]" shapeRendering="crispEdges">
    <rect width={side} height={side} fill="white" /><path d={matrixToPath(matrix)} fill="currentColor" />
  </svg>;
}

export function DomainScreen({ domain, locale, manage, included, canAdd, closeText, t }: {
  domain: CustomDomain; locale: Locale; manage: boolean; included: boolean; canAdd: boolean; closeText: string; t: Copy;
}) {
  const check = useDomainAction(t);
  const useAll = useDomainAction(t);
  const busy = check.busy || useAll.busy;
  const state = domain.broken ? "broken" : domain.status;
  const good = state === "active";
  const parts = domain.hostname.split(".");
  const threeParts = parts.length === 3;
  const codesText = plural(locale, domain.codes, t.codesUsing);
  const changedText = useAll.result.done ? plural(locale, useAll.result.changed ?? 0, t.changed) : "";
  if (good) return <section data-testid="domain-card" data-state={state} className="flex min-h-[calc(100dvh-112px)] sm:min-h-[calc(100dvh-184px)] flex-col items-center gap-3 text-center">
    <div className="flex w-full flex-1 flex-col items-center justify-center gap-[18px] pb-5">
      <HostPicture host={domain.hostname} />
      <div className="min-w-0">
        <h1 className="font-display text-[32px] font-semibold leading-[1.08] tracking-[-.02em] [overflow-wrap:anywhere] sm:text-[44px]" tabIndex={-1} data-account-fallback>{domain.hostname}</h1>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-[17px] font-semibold text-evergreen"><Icon name="check" className="size-[22px]" />{t.status.active}</p>
      </div>
      <p data-testid="domain-codes" className="text-[17px] text-muted" role="status">{changedText ? <span data-testid="domain-use-all-result">{changedText}</span> : codesText}</p>
      {manage && included && <button type="button" data-testid="domain-use-all" data-account-main-button disabled={busy} className={`${accountPrimary} w-full min-h-14 sm:w-auto`}
        onClick={() => useAll.run(() => setForAllAction(domain.id))}>{t.useAll}</button>}
      <p data-testid="domain-use-all-status" role={useAll.error ? "alert" : undefined} aria-hidden={useAll.error ? undefined : true} className={useAll.error ? "text-alert" : "sr-only"}>{useAll.error || changedText}</p>
    </div>
    <DomainPromise t={t} />
    {manage && <div className="flex flex-wrap items-start justify-center gap-x-5">
      {canAdd && <AddAnother t={t} closeText={closeText} />}
      <ResetAddresses locale={locale} t={t} show={domain.codes > 0} />
      <Disconnect domain={domain} t={t} />
    </div>}
    {!manage && <p className="text-muted">{t.readOnly}</p>}
  </section>;
  return <section data-testid="domain-card" data-state={state} className="flex min-h-[calc(100dvh-112px)] sm:min-h-[calc(100dvh-184px)] flex-col">
    <h1 className={accountHeading} tabIndex={-1} data-account-fallback>{t.recordTitle}</h1>
    {state === "broken" && <p className="mt-2.5 text-alert">{t.brokenHelp}</p>}
    {state === "issuing" && <p className="mt-2.5 text-ink">{t.issuingHelp}</p>}
    <p className="mt-2.5 text-[17px] text-muted">{t.recordIntro}</p>
    {domain.status === "active" && <p data-testid="domain-codes" className="mt-2 text-muted">{codesText}</p>}
    <dl className="my-6 border-t border-line">
      <RecordRow label={t.recordType} value="CNAME" t={t} />
      <RecordRow label={t.recordName} value={threeParts ? parts[0] : domain.hostname} t={t} copy testId="domain-record-name" />
      <RecordRow label={t.recordValue} value={domain.target} t={t} copy testId="domain-record-value" />
    </dl>
    {manage && included && domain.status !== "active" && <>
      <button data-testid="domain-check" data-account-main-button disabled={busy} className={`${accountPrimary} sm:self-start`}
        onClick={() => check.run(() => checkDomainAction(domain.id))}>{check.busy ? t.checking : t.check}</button>
      <p role="status" data-testid="domain-check-status" className={`mt-3.5 text-[15px] ${check.error ? "text-alert" : "text-muted"}`}>{check.error || (check.result.done && domain.status === "waiting_dns" ? t.notYet : t.autoCheck)}</p>
    </>}
    <details className="group mb-6 mt-2 text-[15px]">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 self-start font-medium [&::-webkit-details-marker]:hidden">{t.notWorking}<Icon name="chevron-down" className="text-muted group-open:rotate-180" /></summary>
      <p className="text-muted [overflow-wrap:anywhere]">{threeParts ? format(t.fullNameHint, { host: domain.hostname }) : t.recordNameHint} {t.proxyNote}</p>
    </details>
    <div className="mt-auto"><DomainPromise t={t} /></div>
    {manage ? <div className="mt-2 flex flex-wrap items-start gap-x-5">
      <Disconnect domain={domain} t={t} />
      <ResetAddresses locale={locale} t={t} show={domain.codes > 0} />
      {canAdd && <AddAnother t={t} closeText={closeText} />}
    </div> : <p className="mt-2 text-muted">{t.readOnly}</p>}
  </section>;
}
