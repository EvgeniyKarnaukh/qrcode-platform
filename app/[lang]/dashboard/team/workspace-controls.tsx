"use client";

import { Icon } from "@/app/_components/icon";
import { CompactRow, RowTitle, rowChevronClass, summaryClass } from "../compact-row";
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { format } from "@/modules/i18n";
import type { AccountChoice, Client, OpenTransfer, TeamMember } from "@/modules/workspaces/server";
import { MEMBER_ROLES, CLIENT_NAME_MAX } from "@/modules/workspaces";
import type { DashboardTeamMessages as Copy } from "@/messages/dashboard-team";
import type { WorkspacesMessages } from "@/messages/workspaces";
import { buttonPrimary, buttonSecondary, inputClass, quietLinkClass } from "@/app/_components/chrome-classes";
import {
  switchAccountAction, inviteMemberAction, changeMemberRoleAction, removeMemberAction,
  createClientAction, updateClientAction, setClientArchivedAction, assignCodeToClientAction,
  startTransferAction, cancelTransferAction, type WorkspaceActionState,
} from "../workspace-actions";

type Roles = WorkspacesMessages["roles"];

export function Feedback({ state, t }: { state: WorkspaceActionState; t: Copy }) {
  return <p role="status" data-testid="workspace-action-status" data-state={state.error ? "error" : state.ok ? "ok" : "idle"}
    className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>{state.error ?? (state.ok ? t.saved : "")}</p>;
}

export function AccountSwitcher({ accounts, current, href, t, roles }: { accounts: AccountChoice[]; current: string; href: string; t: Copy; roles: Roles }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(async (_: WorkspaceActionState, form: FormData) => {
    const result = await switchAccountAction(String(form.get("account") ?? ""));
    if (result.ok) router.replace(href, { scroll: false });
    return result;
  }, {});
  return (
    <form action={action} className="flex min-w-0 flex-wrap items-end gap-2">
      <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm font-medium">{t.account}
        <select data-testid="account-switcher" className={inputClass} name="account" defaultValue={current}>
          {accounts.map(a => <option key={a.accountId} value={a.accountId}>{format(t.chooseAccount, { email: a.ownerEmail, role: roles[a.role] })}</option>)}
        </select>
      </label>
      <button data-testid="switch-account" type="submit" disabled={pending} className={buttonSecondary}>{t.switchAccount}</button>
      {state.error && <Feedback state={state} t={t} />}
    </form>
  );
}

function RoleSelect({ roles, value = "viewer" }: { roles: Roles; value?: TeamMember["role"] }) {
  return <select name="role" data-testid="member-role-select" defaultValue={value} className={inputClass}>
    {MEMBER_ROLES.map(role => <option key={role} value={role}>{roles[role]}</option>)}
  </select>;
}

export function InviteForm({ t, roles }: { t: Copy; roles: Roles }) {
  const [state, action, pending] = useActionState(inviteMemberAction, {});
  return <form data-testid="invite-member-form" action={action} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
    <label className="flex flex-col gap-1 text-sm font-medium">{t.email}
      <input data-testid="invite-member-email" name="email" type="email" required maxLength={254} className={inputClass} />
    </label>
    <label className="flex flex-col gap-1 text-sm font-medium">{t.role}<RoleSelect roles={roles} /></label>
    <button data-testid="invite-member" type="submit" disabled={pending} className={`${buttonPrimary} gap-2`}><Icon name="send" />{t.invite}</button>
    <Feedback state={state} t={t} />
  </form>;
}

export function MemberRow({ member, t, roles, manage }: { member: TeamMember; t: Copy; roles: Roles; manage: boolean }) {
  const [roleState, changeRole, changing] = useActionState(async (_: WorkspaceActionState, form: FormData) =>
    changeMemberRoleAction(member.id, String(form.get("role") ?? "")), {});
  const [removeState, remove, removing] = useActionState(async () => removeMemberAction(member.id), {});
  const [resendState, resend, resending] = useActionState(inviteMemberAction, {});
  const busy = changing || removing || resending;
  const memberText = <span className="flex min-w-0 flex-1 flex-col gap-x-3 sm:flex-row sm:items-center">
    <span data-testid="member-email" className="min-w-0 flex-1 break-all">{member.email}</span>
    <span className="min-w-0 break-words text-sm font-normal text-muted">{roles[member.role]} · {t[member.state]}</span></span>;
  return <li data-testid="team-member" data-role={member.role} data-state={member.state} className="min-w-0">
    {!manage ? <div className="flex min-h-[50px] items-center gap-2 px-4 py-2">{memberText}</div> :
      <details className="group/row">
        <summary data-testid="team-member-toggle" className={summaryClass}>{memberText}<Icon name="chevron-down" className={rowChevronClass} /></summary>
        <div className="flex flex-col gap-2 px-4 pb-4">
          {member.state === "joined" ? <form action={changeRole} className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-0 flex-[1_1_10rem] flex-col gap-1 text-sm font-medium">{t.role}<RoleSelect key={member.role} roles={roles} value={member.role} /></label>
            <button data-testid="change-member-role" type="submit" disabled={busy} className={quietLinkClass}><Icon name="edit" />{t.changeRole}</button>
          </form> : <form action={resend} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="email" value={member.email} />
            <label className="flex min-w-0 flex-[1_1_10rem] flex-col gap-1 text-sm font-medium">{t.role}<RoleSelect key={member.role} roles={roles} value={member.role} /></label>
            <button data-testid="resend-member-invite" type="submit" disabled={busy} className={quietLinkClass}><Icon name="send" />{t.resend}</button>
          </form>}
          <form action={remove}>
            <button data-testid="remove-member" type="submit" disabled={busy} className={quietLinkClass}><Icon name="close" />{member.state === "joined" ? t.remove : t.cancelInvite}</button>
          </form>
        </div>
      </details>}
    {manage && [roleState, resendState, removeState].map((state, index) => (state.error || state.ok) &&
      <div key={index} className="px-4 pb-2"><Feedback state={state} t={t} /></div>)}
  </li>;
}

function ClientFields({ client, t }: { client?: Client; t: Copy }) {
  return <>
    <label className="flex flex-col gap-1 text-sm font-medium">{t.clientName}
      <input data-testid="client-name" name="name" required maxLength={CLIENT_NAME_MAX} className={inputClass} defaultValue={client?.name} />
    </label>
    <label className="flex flex-col gap-1 text-sm font-medium">{t.contactEmail}
      <input data-testid="client-email" type="email" name="contactEmail" maxLength={254} className={inputClass} defaultValue={client?.contactEmail ?? ""} />
    </label>
  </>;
}

export function ClientForm({ t }: { t: Copy }) {
  const [state, action, pending] = useActionState(createClientAction, {});
  return <form action={action} data-testid="create-client-form" className="flex flex-col gap-3">
    <ClientFields t={t} />
    <button data-testid="create-client" type="submit" disabled={pending} className={`${buttonPrimary} gap-2`}><Icon name="plus" />{t.addClient}</button>
    <Feedback state={state} t={t} />
  </form>;
}

/** Keep the action results outside the disclosure, so closing the row never conceals an error. */
export function ClientRow({ client, count, href, manage, t }: { client: Client; count: string; href: string; manage: boolean; t: Copy }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (disclosure.current && window.matchMedia("(min-width: 640px)").matches) disclosure.current.open = true;
  }, []);
  const [renameState, rename, renaming] = useActionState(updateClientAction.bind(null, client.id), {});
  const [archiveState, archive, archiving] = useActionState(async () => setClientArchivedAction(client.id, !client.archived), {});
  return <li data-testid="client-row" data-archived={client.archived} className="min-w-0">
    <details ref={disclosure} className="group/row">
      <summary className={summaryClass} data-testid="client-toggle">
        <span className="flex min-w-0 flex-1 flex-col gap-x-3 sm:flex-row sm:items-center">
          <span data-testid="client-title" className="min-w-0 flex-1 break-words">{client.name}</span>
          <span className="min-w-0 text-sm font-normal text-muted">
            <span data-testid="client-code-count">{count}</span> · {client.archived ? t.archived : t.active}
          </span>
        </span>
        <Icon name="chevron-down" className={rowChevronClass} />
      </summary>
      <div className="flex min-w-0 flex-col gap-2 px-4 pb-4">
        {client.contactEmail && <p className="break-all text-sm text-muted">{client.contactEmail}</p>}
        <Link data-testid="client-detail" href={href} className={quietLinkClass} aria-label={`${t.report}: ${client.name}`}>
          <Icon name="stats" />{t.report}<Icon name="chevron-right" />
        </Link>
        {manage && <>
          <details className="group/row border-t border-line">
            <summary data-testid="edit-client" className={`${summaryClass} px-0!`}><RowTitle icon="edit" title={t.rename} /></summary>
            <form action={rename} data-testid="rename-client-form" className="flex flex-col gap-3">
              <ClientFields key={`${client.name}:${client.contactEmail}`} client={client} t={t} />
              <button data-testid="rename-client" type="submit" disabled={renaming} className={`${buttonSecondary} gap-2`}><Icon name="save" />{t.rename}</button>
            </form>
          </details>
          <form action={archive}>
            <button data-testid="archive-client" type="submit" disabled={archiving} className={quietLinkClass}><Icon name="archive" />{client.archived ? t.restore : t.archive}</button>
          </form>
        </>}
      </div>
    </details>
    {(renameState.error || renameState.ok) && <div className="px-4 pb-2"><Feedback state={renameState} t={t} /></div>}
    {(archiveState.error || archiveState.ok) && <div className="px-4 pb-2"><Feedback state={archiveState} t={t} /></div>}
  </li>;
}

export type ClientOption = Pick<Client, "id" | "name" | "archived">;

export function AssignClient({ codeId, current, clients, included, t }: {
  codeId: string; current: string | null; clients: ClientOption[]; included: boolean; t: Copy;
}) {
  const [state, action, pending] = useActionState(async (_: WorkspaceActionState, form: FormData) =>
    form.has("client") ? assignCodeToClientAction(codeId, String(form.get("client") ?? "") || null) : { error: t.notAllowed }, {});
  const choices = clients.filter(c => included && !c.archived || c.id === current);
  return <form action={action} className="flex flex-wrap items-end gap-2">
    <label className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1 text-sm font-medium">{t.clientLabel}
      <select data-testid="assign-client" name="client" defaultValue={current ?? ""} className={inputClass}>
        <option value="">{t.noClient}</option>
        {current && !choices.some(c => c.id === current) && <option value={current} disabled>{t.clientLabel}</option>}
        {choices.map(c => <option key={c.id} value={c.id} disabled={c.archived || !included}>{c.name}</option>)}
      </select>
    </label>
    <button data-testid="save-client-assignment" type="submit" disabled={pending} className={buttonSecondary}>{t.assign}</button>
    <Feedback state={state} t={t} />
  </form>;
}

export function TransferForm({ codeId, t }: { codeId: string; t: Copy }) {
  const [state, action, pending] = useActionState(startTransferAction.bind(null, codeId), {});
  return <CompactRow icon="send" title={t.transfer} testId="transfer-code">
    <form action={action} className="flex flex-col gap-3 [&_input]:min-h-12">
      <p className="text-sm text-muted">{t.transferNote}</p>
      <label className="flex flex-col gap-1 text-sm font-medium">{t.email}
        <input data-testid="transfer-email" name="email" type="email" required maxLength={254} className={inputClass} />
      </label>
      <button data-testid="send-transfer" type="submit" disabled={pending} className={`${buttonSecondary} gap-2 w-full`}><Icon name="send" />{t.sendTransfer}</button>
      <Feedback state={state} t={t} />
    </form>
  </CompactRow>;
}

export function CancelTransfer({ transfer, date, t }: { transfer: Pick<OpenTransfer, "id" | "toEmail">; date: string; t: Copy }) {
  const [state, action, pending] = useActionState(async () => cancelTransferAction(transfer.id), {});
  return <form action={action} className="flex flex-wrap items-center gap-2" data-testid="open-transfer">
    <p className="min-w-0 break-all text-sm text-muted">{format(t.pendingTransfer, { email: transfer.toEmail, date })}</p>
    <button data-testid="cancel-transfer" type="submit" disabled={pending} className={buttonSecondary}>{t.cancelTransfer}</button>
    <Feedback state={state} t={t} />
  </form>;
}

export function PrintReport({ t }: { t: Copy }) {
  return <button type="button" className={quietLinkClass} data-testid="print-report" onClick={() => window.print()}><Icon name="print" />{t.print}</button>;
}
