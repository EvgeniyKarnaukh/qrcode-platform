"use client";

import { Icon } from "@/app/_components/icon";
import { useActionState } from "react";
import { buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
import type { DomainsMessages } from "@/messages/domains";
import {
  setCodeAddress,
  type DomainState,
} from "./actions";

const statusClass = (error: boolean) => `text-sm ${error ? "text-alert" : "text-muted"}`;

/** On a code card: which address its picture carries. */
export function CodeAddress({ codeId, current, hosts, t, saveText }: { codeId: string; current: string | null; hosts: string[]; t: DomainsMessages; saveText: string }) {
  const [state, action, pending] = useActionState<DomainState, FormData>(setCodeAddress.bind(null, codeId), {});
  const options = current && !hosts.includes(current) ? [current, ...hosts] : hosts;
  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor={`a-${codeId}`} className="sr-only">{t.addressLabel}</label>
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
