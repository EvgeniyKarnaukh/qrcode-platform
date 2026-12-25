"use client";
import { Icon, type IconName } from "@/app/_components/icon";

import { rowChevronClass, summaryClass } from "../compact-row";
import { useActionState, useState, useTransition } from "react";
import type { ApiMessages } from "@/messages/api";
import { buttonPrimary, quietLinkClass, inputClass } from "@/app/_components/chrome-classes";
import {
  createKeyAction,
  createWebhookAction,
  deleteWebhookAction,
  enableWebhookAction,
  revokeKeyAction,
  testWebhookAction,
  type SecretState,
  type SimpleState,
} from "./actions";

type T = ApiMessages["dashboard"];

function Secret({ title, note, value, testId, t }: { title: string; note: string; value: string; testId: string; t: T }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <div role="status" className="flex flex-col gap-2 rounded-control border-2 border-evergreen bg-surface p-4">
      <p className="font-semibold">{title}</p>
      <code data-testid={testId} className="break-all font-mono text-[14px] select-all">
        {value}
      </code>
      <p className="text-sm text-muted">{note}</p>
      <button type="button" className={`${quietLinkClass} self-start`} data-testid={`${testId}-copy`}
        onClick={async () => {
          try { await navigator.clipboard.writeText(value); setCopyState("copied"); }
          catch { setCopyState("failed"); }
        }}><Icon name="copy" />{t.copy}</button>
      {copyState !== "idle" && <p role="status" className={copyState === "failed" ? "text-sm text-alert" : "text-sm text-muted"}>{copyState === "copied" ? t.copied : t.copyFailed}</p>}
    </div>
  );
}

export function CreateKeyForm({ t }: { t: T }) {
  const [state, action, pending] = useActionState<SecretState, FormData>(createKeyAction, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="key-name" className="text-sm font-medium">
        {t.keyName}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="key-name" name="name" required maxLength={60} placeholder={t.keyNamePlaceholder} className={inputClass} data-testid="api-key-name" />
        <button type="submit" disabled={pending} className={`${buttonPrimary} gap-2 shrink-0`} data-testid="api-key-create">
          <Icon name="plus" />{pending ? t.creating : t.createKey}
        </button>
      </div>
      {state.error ? <p role="alert">{state.error}</p> : null}
      {state.secret ? <Secret title={t.newKeyTitle} note={t.newKeyNote} value={state.secret} testId="api-key-secret" t={t} /> : null}
    </form>
  );
}

export function CreateWebhookForm({ t }: { t: T }) {
  const [state, action, pending] = useActionState<SecretState, FormData>(createWebhookAction, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="webhook-url" className="text-sm font-medium">
        {t.webhookUrl}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="webhook-url" name="url" data-testid="webhook-url" type="url" required placeholder={t.webhookUrlPlaceholder} className={inputClass} />
        <button type="submit" disabled={pending} className={`${buttonPrimary} gap-2 shrink-0`} data-testid="webhook-create">
          <Icon name="plus" />{t.addWebhook}
        </button>
      </div>
      {state.error ? <p role="alert">{state.error}</p> : null}
      {state.secret ? <Secret title={t.newSecretTitle} note={t.newSecretNote} value={state.secret} testId="webhook-secret" t={t} /> : null}
    </form>
  );
}

/** A small button that runs one action and shows its message or error. */
export function ActionButton({
  label,
  icon,
  run,
  confirm: confirmText,
  report,
}: {
  label: string;
  icon: IconName;
  run: () => Promise<SimpleState>;
  confirm?: string;
  report: (result: SimpleState) => void;
}) {
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={pending}
        className={quietLinkClass}
        onClick={() => {
          if (confirmText && !window.confirm(confirmText)) return;
          start(async () => report(await run()));
        }}
      >
        <Icon name={icon} />{label}
      </button>
    </span>
  );
}

export function ApiRow({ t, id, label, meta, kind, enabled = true }: {
  t: T; id: string; label: string; meta: string; kind: "key" | "webhook"; enabled?: boolean;
}) {
  const [results, setResults] = useState<Record<string, SimpleState>>({});
  const report = (action: string) => (result: SimpleState) => setResults(previous => ({ ...previous, [action]: result }));
  return <li className="min-w-0" data-testid={`api-${kind}-row`}>
    <details className="group/row">
      <summary className={`${summaryClass} px-0!`} data-testid={`api-${kind}-toggle`}>
        {kind === "webhook" && <Icon name="link" />}
        <span className="flex min-w-0 flex-1 flex-col break-all">
          <span>{label}</span>
          {meta && <span className="text-sm font-normal text-muted">{meta}</span>}
        </span>
        <Icon name="chevron-down" className={rowChevronClass} />
      </summary>
      <div className="flex flex-wrap gap-x-5 pb-2">
        {kind === "key" ?
          <ActionButton label={t.revoke} icon="close" confirm={t.revokeConfirm} run={() => revokeKeyAction(id)} report={report("revoke")} /> :
          <>
            <ActionButton label={t.sendTest} icon="send" run={() => testWebhookAction(id)} report={report("sendTest")} />
            {enabled ? null : <ActionButton label={t.enable} icon="link" run={() => enableWebhookAction(id)} report={report("enable")} />}
            <ActionButton label={t.remove} icon="close" run={() => deleteWebhookAction(id)} report={report("remove")} />
          </>}
      </div>
    </details>
    {!enabled && <p className="pb-2 text-sm text-alert">{t.off}</p>}
    {Object.entries(results).map(([action, result]) => <div key={action}>
      {result.error && <p role="alert" className="pb-2 text-sm text-alert">{result.error}</p>}
      {result.message && <p role="status" className="pb-2 text-sm text-muted">{result.message}</p>}
    </div>)}
  </li>;
}
