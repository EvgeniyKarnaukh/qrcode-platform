"use client";

import { useActionState, useState, useTransition } from "react";
import type { ApiMessages } from "@/messages/api";
import { ConfirmAction } from "../confirm-action";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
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

function Secret({ title, note, value, testId }: { title: string; note: string; value: string; testId: string }) {
  return (
    <div role="status" className="flex flex-col gap-2 rounded-control border-2 border-evergreen bg-surface p-4">
      <p className="font-semibold">{title}</p>
      <code data-testid={testId} className="break-all font-mono text-[14px] select-all">
        {value}
      </code>
      <p className="text-sm text-muted">{note}</p>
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
        <button type="submit" disabled={pending} className={buttonPrimary} data-testid="api-key-create">
          {pending ? t.creating : t.createKey}
        </button>
      </div>
      {state.error ? <p role="alert">{state.error}</p> : null}
      {state.secret ? <Secret title={t.newKeyTitle} note={t.newKeyNote} value={state.secret} testId="api-key-secret" /> : null}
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
        <input id="webhook-url" name="url" type="url" required placeholder={t.webhookUrlPlaceholder} className={inputClass} />
        <button type="submit" disabled={pending} className={buttonPrimary}>
          {t.addWebhook}
        </button>
      </div>
      {state.error ? <p role="alert">{state.error}</p> : null}
      {state.secret ? <Secret title={t.newSecretTitle} note={t.newSecretNote} value={state.secret} testId="webhook-secret" /> : null}
    </form>
  );
}

/** A small button that runs one action and shows its message or error. */
export function ActionButton({
  label,
  run,
  confirm,
}: {
  label: string;
  run: () => Promise<SimpleState>;
  confirm?: { question: string; yes: string; keep: string; testId: string };
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<SimpleState>({});
  const act = () => start(async () => setResult(await run()));
  return (
    <span className="inline-flex min-w-0 flex-col gap-1">
      {confirm ? <ConfirmAction label={label} busy={pending} onYes={act} {...confirm} /> : (
        <button type="button" disabled={pending} className={buttonSecondary} onClick={act}>
          {label}
        </button>
      )}
      {result.error ? <span role="alert" className="text-sm">{result.error}</span> : null}
      {result.message ? <span role="status" className="text-sm text-muted">{result.message}</span> : null}
    </span>
  );
}

export function KeyActions({ t, keyId }: { t: T; keyId: string }) {
  return <ActionButton label={t.revoke} confirm={{ question: t.revokeConfirm, yes: t.revokeYes, keep: t.keep, testId: "api-key-revoke" }} run={() => revokeKeyAction(keyId)} />;
}

export function WebhookActions({ t, id, enabled }: { t: T; id: string; enabled: boolean }) {
  return (
    <span className="flex flex-wrap gap-2">
      <ActionButton label={t.sendTest} run={() => testWebhookAction(id)} />
      {enabled ? null : <ActionButton label={t.enable} run={() => enableWebhookAction(id)} />}
      <ActionButton label={t.remove} confirm={{ question: t.removeQuestion, yes: t.removeYes, keep: t.keep, testId: "webhook-remove" }} run={() => deleteWebhookAction(id)} />
    </span>
  );
}
