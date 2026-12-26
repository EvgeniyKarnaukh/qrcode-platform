"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent, type ReactNode, type RefObject } from "react";
import { Icon } from "@/app/_components/icon";
import { accountField, accountHeading, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";
import { Sheet, restoreAccountFocus } from "@/app/_components/account/sheet";
import { RowMenu, type RowMenuAction } from "@/app/_components/account/row-menu";
import { format, formatNumber, href, plural, type Locale } from "@/modules/i18n";
import { CLIENT_NAME_MAX } from "@/modules/workspaces";
import type { Client } from "@/modules/workspaces/server";
import type { DashboardTeamMessages as Copy } from "@/messages/dashboard-team";
import { createClientAction, updateClientAction, setClientArchivedAction, type WorkspaceActionState } from "../workspace-actions";

const tints = ["#ddf3ef", "#ffe3db", "#e3e9fb", "#fdf0cf", "#f0e4f7"];
const pair = "grid grid-cols-2 gap-2.5 [&>button]:min-w-0 [&>button]:px-3 [&>button]:[overflow-wrap:anywhere]";

function useClientAction(failedText: string) {
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");
  const running = useRef(false);
  function run(action: () => Promise<WorkspaceActionState>, success: () => void) {
    if (running.current) return;
    running.current = true;
    setError("");
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) success();
        else setError(result.error ?? failedText);
      } catch {
        setError(failedText);
      } finally {
        running.current = false;
      }
    });
  }
  return { busy, error, clear: () => setError(""), run };
}

function ClientSheet({ client, t, closeText, opener, onClose, onSaved, failedText }: {
  client?: Client; t: Copy; closeText: string; opener: RefObject<HTMLElement | null>;
  onClose: () => void; onSaved: () => void; failedText: string;
}) {
  const [name, setName] = useState(client?.name ?? "");
  const [email, setEmail] = useState(client?.contactEmail ?? "");
  const { busy, error, run } = useClientAction(failedText);
  const title = client ? t.editDetails : t.addClientTitle;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(() => client ? updateClientAction(client.id, {}, form) : createClientAction({}, form), onSaved);
  }
  return <Sheet open onClose={onClose} label={title} busy={busy} opener={opener} testId={client ? "edit-client-sheet" : "add-client-sheet"}>
    <h2 className={accountSheetHeading}>{title}</h2>
    <form onSubmit={submit} data-testid={client ? "rename-client-form" : "create-client-form"} className="flex flex-col gap-[18px]">
      <label className="flex flex-col gap-2 font-medium">{t.clientName}
        <input data-testid="client-name" name="name" required maxLength={CLIENT_NAME_MAX} className={accountField} value={name} onChange={event => setName(event.target.value)} />
      </label>
      <label className="flex flex-col gap-2 font-medium">{t.contactEmail}
        <input data-testid="client-email" type="email" name="contactEmail" maxLength={254} className={accountField} value={email} onChange={event => setEmail(event.target.value)} />
      </label>
      {error && <p role="alert" data-testid="client-sheet-error" className="text-alert">{error}</p>}
      <div className={pair}>
        <button data-testid={client ? "rename-client" : "create-client"} disabled={busy} className={accountPrimary}>{client ? t.save : t.addClient}</button>
        <button type="button" disabled={busy} className={accountQuiet} onClick={onClose}>{closeText}</button>
      </div>
    </form>
  </Sheet>;
}

function RestoreClient({ client, t, failedText, onSaved }: { client: Client; t: Copy; failedText: string; onSaved: () => void }) {
  const { busy, error, run } = useClientAction(failedText);
  return <>
    <button className="min-h-11 shrink-0 cursor-pointer text-sm font-medium text-evergreen disabled:opacity-50" data-testid="archive-client" disabled={busy}
      onClick={() => run(() => setClientArchivedAction(client.id, false), () => { onSaved(); restoreAccountFocus(null); })}>{t.restore}</button>
    {error && <p role="alert" className="basis-full pb-3 text-alert">{error}</p>}
  </>;
}

export function ClientsBoard({ clients, limit, manage, locale, t, closeText, failedText }: {
  clients: Client[]; limit: number; manage: boolean; locale: Locale; t: Copy; closeText: string; failedText: string;
}) {
  const [add, setAdd] = useState(false);
  const [status, setStatus] = useState("");
  const opener = useRef<HTMLElement | null>(null);
  const active = clients.filter(c => !c.archived);
  const archived = clients.filter(c => c.archived);
  const rows = (items: Client[]) => <ul className="border-t border-line">
    {items.map((client, index) => <li key={client.id} data-testid="client-row" data-archived={client.archived}
      className="flex flex-wrap items-center gap-x-3 border-b border-line">
      <Link data-testid="client-detail" href={href(locale, `/dashboard/clients/${client.id}`)} className="flex min-w-0 flex-1 items-center gap-3.5 py-3.5 text-ink no-underline hover:text-evergreen">
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-[12px] font-display text-lg font-semibold text-ink" style={{ backgroundColor: tints[index % tints.length] }}>{client.name.charAt(0).toUpperCase()}</span>
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <span data-testid="client-name-text" className="block text-[17px] font-semibold">{client.name}</span>
          <span data-testid="client-code-count" className="block text-[15px] text-muted">{plural(locale, client.codeCount, t.clientCodes)}</span>
        </span>
        <Icon name="chevron-right" className="text-muted" />
      </Link>
      {client.archived && manage && <RestoreClient client={client} t={t} failedText={failedText} onSaved={() => setStatus(t.saved)} />}
    </li>)}
  </ul>;
  return <>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className={accountHeading} tabIndex={-1} data-account-fallback>{t.clients}</h1>
      {manage && <button type="button" data-testid="open-add-client" data-account-main-button className={`${accountPrimary} pl-3.5 pr-[18px]`}
        onClick={event => { opener.current = event.currentTarget; setAdd(true); }}><Icon name="plus" />{t.addClient}</button>}
    </div>
    <p data-testid="client-usage" className="mt-1.5 text-muted">{format(t.clientSlots, { used: formatNumber(locale, active.length), limit: formatNumber(locale, limit) })}</p>
    <p role="status" data-testid="clients-status" className="text-[15px] text-evergreen empty:hidden">{status}</p>
    <div className="mt-6">{active.length ? rows(active) : <p className="text-muted">{t.noClients}</p>}</div>
    {!!archived.length && <details data-testid="archived-clients" className="group mt-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-[15px] font-medium text-muted [&::-webkit-details-marker]:hidden">{t.archived} ({formatNumber(locale, archived.length)})<Icon name="chevron-down" className="group-open:rotate-180" /></summary>
      {rows(archived)}
    </details>}
    {add && manage && <ClientSheet t={t} closeText={closeText} opener={opener} failedText={failedText}
      onClose={() => setAdd(false)} onSaved={() => { setStatus(t.saved); setAdd(false); }} />}
  </>;
}

export function ClientHeading({ client, manage, included, t, closeText, failedText, children }: {
  client: Client; manage: boolean; included: boolean; t: Copy; closeText: string; failedText: string; children?: ReactNode;
}) {
  const [overlay, setOverlay] = useState<"menu" | "edit" | null>(null);
  const [status, setStatus] = useState("");
  const opener = useRef<HTMLElement | null>(null);
  const { busy, error, clear, run } = useClientAction(failedText);
  const actions: RowMenuAction[] = [];
  if (manage) actions.push({ label: t.editDetails, testId: "edit-client", run: () => setOverlay("edit") });
  if (included) actions.push({ label: t.print, testId: "print-report", run: () => { setOverlay(null); window.print(); } });
  if (manage) actions.push({ label: client.archived ? t.restore : t.archive, testId: "archive-client", run: () =>
    run(() => setClientArchivedAction(client.id, !client.archived), () => { setStatus(t.saved); setOverlay(null); }) });
  return <>
    <div className="flex items-start justify-between gap-3">
      <h1 className={`${accountHeading} min-w-0`} tabIndex={-1} data-account-fallback>{client.name}</h1>
      {!!actions.length && <RowMenu open={overlay === "menu"} onOpen={button => { opener.current = button; clear(); setOverlay("menu"); }}
        onClose={() => setOverlay(null)} label={format(t.clientOptions, { name: client.name })} name={client.name}
        subtitle={client.contactEmail} actions={actions} closeText={closeText} testId="client-menu" busy={busy} error={error} />}
    </div>
    {client.contactEmail && <p className="mt-1.5 text-muted [overflow-wrap:anywhere]">{client.contactEmail}</p>}
    {client.archived && <p className="text-muted">{t.archived}</p>}
    <p data-testid="clients-status" role="status" className="text-[15px] text-evergreen empty:hidden">{status}</p>
    {children}
    {overlay === "edit" && manage && <ClientSheet client={client} t={t} closeText={closeText} opener={opener} failedText={failedText}
      onClose={() => setOverlay(null)} onSaved={() => { setStatus(t.saved); setOverlay(null); }} />}
  </>;
}
