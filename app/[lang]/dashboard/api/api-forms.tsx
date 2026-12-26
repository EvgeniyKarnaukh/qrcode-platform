"use client";

import { useLayoutEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { accountDanger, accountField, accountPair, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";
import { Sheet } from "@/app/_components/account/sheet";
import { RowMenu } from "@/app/_components/account/row-menu";
import { Icon } from "@/app/_components/icon";
import { format } from "@/modules/i18n";
import type { ApiMessages } from "@/messages/api";
import { createKeyAction, createWebhookAction, deleteWebhookAction, enableWebhookAction, revokeKeyAction, testWebhookAction, type SimpleState } from "./actions";

type T = ApiMessages["dashboard"];
type Key = { id: string; name: string; prefix: string; detail: string };
type Hook = { id: string; name: string; enabled: boolean; detail: string };
type Open = { kind: "new-key" | "new-hook" } | { kind: "key-menu" | "revoke"; row: Key } | { kind: "hook-menu" | "stop"; row: Hook } | { kind: "secret"; value: string; keySecret: boolean };

function Secret({ t, value, keySecret, onSaved }: { t: T; value: string; keySecret: boolean; onSaved: () => void }) {
  const code = useRef<HTMLElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  useLayoutEffect(() => { copyButton.current?.focus({ preventScroll: true }); }, []);
  async function copy() {
    try { await navigator.clipboard.writeText(value); setCopied(true); }
    catch {
      setCopied(false);
      if (code.current) {
        const range = document.createRange();
        range.selectNodeContents(code.current);
        const selection = window.getSelection();
        selection?.removeAllRanges(); selection?.addRange(range);
      }
    }
  }
  return <>
    <h2 className={accountSheetHeading}>{t.copyTitle}</h2>
    <p className="text-[15px] text-muted">{keySecret ? t.newKeyNote : t.newSecretNote}</p>
    <code ref={code} data-testid={keySecret ? "api-key-secret" : "webhook-secret"} className="select-all rounded-[14px] bg-quiet p-[18px] font-mono text-base [overflow-wrap:anywhere]">{value}</code>
    <button ref={copyButton} type="button" className={`${accountPrimary} min-h-14`} data-testid="secret-copy" onClick={() => void copy()}><Icon name="copy" /><span aria-live="polite">{copied ? t.copied : t.copy}</span></button>
    <button type="button" className={accountQuiet} data-testid="secret-saved" onClick={onSaved}>{t.savedIt}</button>
  </>;
}

export function ApiBoard({ t, closeText, usage, percent, keys, hooks }: { t: T; closeText: string; usage: string; percent: number; keys: Key[]; hooks: Hook[] }) {
  const [open, setOpen] = useState<Open | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, start] = useTransition();
  const inFlight = useRef(false);
  const opener = useRef<HTMLElement | null>(null);
  const close = () => { if (!inFlight.current) { setOpen(null); setError(""); setValue(""); } };
  function show(next: Open, button: HTMLElement) {
    if (inFlight.current) return;
    opener.current = button; setError(""); setStatus(""); setValue(""); setOpen(next);
  }
  function run(action: () => Promise<SimpleState>) {
    if (inFlight.current) return;
    inFlight.current = true; setError("");
    start(async () => {
      try {
        const result = await action();
        if (result.ok) { setOpen(null); setStatus(result.message ?? ""); }
        else setError(result.error ?? t.errors.failed);
      } catch { setError(t.errors.failed); }
      finally { inFlight.current = false; }
    });
  }
  function submit(e: FormEvent<HTMLFormElement>, key: boolean) {
    e.preventDefault();
    if (inFlight.current) return;
    const form = new FormData(e.currentTarget);
    inFlight.current = true; setError("");
    start(async () => {
      try {
        const result = await (key ? createKeyAction({}, form) : createWebhookAction({}, form));
        if (result.secret) { setOpen({ kind: "secret", value: result.secret, keySecret: key }); setValue(""); }
        else setError(result.error ?? t.errors.failed);
      } catch { setError(t.errors.failed); }
      finally { inFlight.current = false; }
    });
  }
  const actionClass = "inline-flex min-h-11 cursor-pointer items-center gap-1 font-semibold text-evergreen-deep disabled:opacity-50";
  const alert = error && <p role="alert" className="text-alert [overflow-wrap:anywhere]">{error}</p>;
  const closeButton = <button type="button" className={accountQuiet} disabled={busy} onClick={close}>{closeText}</button>;
  const create = open?.kind === "new-key" || open?.kind === "new-hook";
  const keyForm = open?.kind === "new-key";
  const question = open?.kind === "revoke" || open?.kind === "stop";
  const revoke = open?.kind === "revoke";
  const questionTitle = revoke ? t.revokeTitle : t.stopTitle;
  const questionId = revoke ? "api-key-revoke-question" : "webhook-remove-question";
  const dialogTitle = keyForm ? t.newKey : t.webhookTitle;
  return <>
    <div className="mt-5">
      <div className="flex flex-wrap justify-between gap-2"><span className="text-muted">{t.requestsToday}</span><span className="font-semibold">{usage}</span></div>
      <div className="mt-2 h-2 overflow-hidden rounded bg-quiet" aria-hidden="true"><div className="h-full rounded bg-aqua" style={{ width: `${percent}%` }} /></div>
      <p className="mt-2 text-sm text-muted">{t.resets}</p>
      <p data-testid="api-status" role="status" className="text-evergreen-deep empty:h-0">{status}</p>
    </div>
    <section className="mt-[26px] sm:mt-9">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="text-[19px] font-semibold">{t.keysTitle}</h2>
        <button type="button" data-testid="open-new-key" data-account-main-button className={actionClass} disabled={busy} onClick={e => show({ kind: "new-key" }, e.currentTarget)}><Icon name="plus" />{t.newKey}</button>
      </div>
      {keys.length === 0 ? <p className="mt-2 text-muted">{t.keysEmpty}</p> : <ul className="divide-y divide-line border-y border-line">
        {keys.map(row => <li key={row.id} data-testid="api-key-row" className="flex items-center justify-between gap-2 py-3">
          <div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-medium">{row.name}</p><p className="text-[15px] text-muted">{row.detail}</p></div>
          <RowMenu open={open?.kind === "key-menu" && open.row.id === row.id} onOpen={button => show({ kind: "key-menu", row }, button)} onClose={close}
            label={format(t.options, { name: row.name })} name={row.name} subtitle={<><span className="font-mono">{row.prefix}…</span> · {row.detail}</>} closeText={closeText}
            desktopSubtitle={<span className="font-mono">{row.prefix}…</span>} testId="api-key-menu" busy={busy} error={error} actions={[{ label: t.revokeKey, testId: "api-key-revoke", danger: true, run: () => { setError(""); setOpen({ kind: "revoke", row }); } }]} />
        </li>)}
      </ul>}
    </section>
    <section className="mt-[26px] sm:mt-9">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="text-[19px] font-semibold">{t.webhooksTitle}</h2>
        <button type="button" data-testid="open-new-webhook" className={actionClass} disabled={busy} onClick={e => show({ kind: "new-hook" }, e.currentTarget)}><Icon name="plus" />{t.addWebhook}</button>
      </div>
      <p className="text-[15px] text-muted">{t.webhooksShort}</p>
      {hooks.length === 0 ? <p className="mt-3 text-muted">{t.webhooksEmpty}</p> : <ul className="mt-2 divide-y divide-line border-y border-line">
        {hooks.map(row => <li key={row.id} data-testid="webhook-row" className="flex items-center justify-between gap-2 py-3">
          <div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-medium">{row.name}</p><p className={`text-[15px] ${row.enabled ? "text-muted" : "text-alert"}`}>{row.detail}</p></div>
          <RowMenu open={open?.kind === "hook-menu" && open.row.id === row.id} onOpen={button => show({ kind: "hook-menu", row }, button)} onClose={close}
            label={format(t.options, { name: row.name })} name={row.name} subtitle={<span className={row.enabled ? "text-muted" : "text-alert"}>{row.detail}</span>} closeText={closeText} testId="webhook-menu" busy={busy} error={error}
            actions={[{ label: t.sendTest, testId: "webhook-test", run: () => run(() => testWebhookAction(row.id)) },
              ...(!row.enabled ? [{ label: t.enable, testId: "webhook-enable", run: () => run(() => enableWebhookAction(row.id)) }] : []),
              { label: t.stop, testId: "webhook-remove", danger: true, run: () => { setError(""); setOpen({ kind: "stop", row }); } }]} />
        </li>)}
      </ul>}
    </section>
    {(create || open?.kind === "secret") && <Sheet open onClose={close} label={open.kind === "secret" ? t.copyTitle : dialogTitle}
      testId={open.kind === "secret" ? "secret-sheet" : keyForm ? "new-key-sheet" : "new-webhook-sheet"}
      busy={busy} dismissible={open.kind !== "secret"} opener={opener}>
      {open.kind === "secret" ? <Secret t={t} value={open.value} keySecret={open.keySecret} onSaved={close} /> : <>
        <h2 className={accountSheetHeading}>{dialogTitle}</h2>
        <form className="flex flex-col gap-4" onSubmit={e => submit(e, keyForm)}>
          <label className="flex flex-col gap-2 text-sm font-medium">{keyForm ? t.keyName : t.webhookUrl}
            <input id={keyForm ? "key-name" : "webhook-url"} data-testid={keyForm ? "api-key-name" : "webhook-url"} name={keyForm ? "name" : "url"} type={keyForm ? "text" : "url"} required maxLength={keyForm ? 60 : undefined}
              value={value} onChange={e => setValue(e.target.value)} placeholder={keyForm ? t.keyNamePlaceholder : t.webhookUrlPlaceholder} className={accountField} />
          </label>
          {!keyForm && <p className="text-[15px] text-muted">{t.webhooksIntro}</p>}
          {alert}
          <div className={accountPair}>
            <button type="submit" className={accountPrimary} disabled={busy} data-testid={keyForm ? "api-key-create" : "webhook-create"}>{keyForm ? busy ? t.creating : t.createKey : t.addWebhook}</button>
            {closeButton}
          </div>
        </form>
      </>}
    </Sheet>}
    {question && <Sheet open onClose={close} label={questionTitle} testId={questionId} busy={busy} opener={opener}>
      <h2 className={accountSheetHeading}>{questionTitle}</h2>
      <p className="[overflow-wrap:anywhere]">{format(revoke ? t.revokeConfirm : t.removeQuestion, { name: open.row.name })}</p>{alert}
      <div className={accountPair}>
        <button type="button" className={accountDanger} data-testid={`${revoke ? "api-key-revoke" : "webhook-remove"}-yes`} disabled={busy} onClick={() => run(() => revoke ? revokeKeyAction(open.row.id) : deleteWebhookAction(open.row.id))}>{revoke ? t.revokeYes : t.removeYes}</button>
        <button type="button" className={accountQuiet} data-testid={`${revoke ? "api-key-revoke" : "webhook-remove"}-keep`} data-sheet-focus disabled={busy} onClick={close}>{t.keep}</button>
      </div>
    </Sheet>}
  </>;
}
