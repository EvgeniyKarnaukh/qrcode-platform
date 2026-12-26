"use client";

import { useLayoutEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/app/_components/icon";
import { accountPrimary, accountQuiet, accountDanger, accountHeading, accountSheetHeading, accountField } from "@/app/_components/chrome-classes";
import { RowMenu, type RowMenuAction } from "@/app/_components/account/row-menu";
import { Sheet, restoreAccountFocus } from "@/app/_components/account/sheet";
import { format } from "@/modules/i18n";
import { MEMBER_ROLES, type MemberRole } from "@/modules/workspaces";
import type { TeamMember, TeamView } from "@/modules/workspaces/server";
import type { DashboardTeamMessages as Copy } from "@/messages/dashboard-team";
import type { WorkspacesMessages } from "@/messages/workspaces";
import { inviteMemberAction, changeMemberRoleAction, removeMemberAction, type WorkspaceActionState } from "../workspace-actions";

type Roles = WorkspacesMessages["roles"];
type Overlay = { kind: "invite" } | { kind: "menu" | "role" | "remove"; memberId: string };
const tints = ["#ddf3ef", "#ffe3db", "#e3e9fb", "#fdf0cf", "#f0e4f7"] as const;

function Avatar({ email, index }: { email: string; index: number }) {
  return <span aria-hidden="true" style={{ backgroundColor: tints[index % tints.length] }}
    className="flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold text-ink">
    {email.charAt(0).toUpperCase()}
  </span>;
}

function MemberText({ email, subtitle, member = false }: { email: string; subtitle: ReactNode; member?: boolean }) {
  return <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
    <span data-testid={member ? "member-email" : undefined} className="block font-medium">{email}</span>
    <div className="text-[15px]">{subtitle}</div>
  </div>;
}

function RoleChoices({ value, onChange, t, roles, busy, focus = false }: {
  value: MemberRole; onChange: (role: MemberRole) => void; t: Copy; roles: Roles; busy: boolean; focus?: boolean;
}) {
  const notes = { admin: t.roleAdmin, editor: t.roleEditor, viewer: t.roleViewer };
  return <fieldset disabled={busy} className="min-w-0">
    <legend className="sr-only">{t.role}</legend>
    {MEMBER_ROLES.map(role => <label key={role}
      className="relative flex min-h-16 cursor-pointer items-center gap-3.5 border-t border-line py-2 leading-[1.4] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-evergreen">
      <input type="radio" name="role" value={role} checked={value === role} onChange={() => onChange(role)}
        data-testid={`member-role-${role}`} data-sheet-focus={focus && value === role ? "" : undefined} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className="block font-semibold">{roles[role]}</span>
        <span className="block text-[15px] text-muted">{notes[role]}</span>
      </span>
      <span className="flex w-[22px] shrink-0 text-evergreen">{value === role && <Icon name="check" className="size-[22px]" />}</span>
    </label>)}
  </fieldset>;
}

const pair = "grid grid-cols-2 gap-2.5 [&>button]:min-w-0 [&>button]:px-3 [&>button]:[overflow-wrap:anywhere]";

export function TeamBoard({ team, currentEmail, isOwner, manage, t, roles, closeText, failedText, seats }: {
  team: TeamView; currentEmail: string; isOwner: boolean; manage: boolean;
  t: Copy; roles: Roles; closeText: string; failedText: string; seats: string;
}) {
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("editor");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, startTransition] = useTransition();
  const inFlight = useRef(false);
  const opener = useRef<HTMLElement | null>(null);
  const selected = overlay && overlay.kind !== "invite" ? team.members.find(member => member.id === overlay.memberId) : undefined;
  // A refresh can remove a member or the permission to edit; do not keep a stale sheet open.
  if (overlay && (!manage || (overlay.kind !== "invite" && !selected))) setOverlay(null);
  useLayoutEffect(() => {
    if (!overlay && !busy && opener.current) {
      restoreAccountFocus(opener.current);
      opener.current = null;
    }
  }, [overlay, busy]);

  function openInvite(button: HTMLButtonElement) {
    opener.current = button;
    setEmail("");
    setRole("editor");
    setError("");
    setOverlay({ kind: "invite" });
  }
  function openMenu(member: TeamMember, button: HTMLButtonElement) {
    opener.current = button;
    setError("");
    setOverlay({ kind: "menu", memberId: member.id });
  }
  function advance(kind: "role" | "remove", member: TeamMember) {
    setError("");
    setRole(member.role);
    // RowMenu's layout cleanup closes its dialog before the new sheet opens.
    setOverlay({ kind, memberId: member.id });
  }
  function close() {
    if (!inFlight.current) setOverlay(null);
  }

  function run(action: () => Promise<WorkspaceActionState>, success: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setError("");
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          setStatus(success);
          setOverlay(null);
        } else setError(result.error ?? failedText);
      } catch {
        setError(failedText);
      } finally {
        inFlight.current = false;
      }
    });
  }

  function invite(target: string, memberRole: MemberRole) {
    const form = new FormData();
    form.set("email", target);
    form.set("role", memberRole);
    run(() => inviteMemberAction({}, form), format(t.inviteSent, { email: target.trim().toLowerCase() }));
  }
  function submitInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    invite(email, role);
  }
  function submitRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    if (selected.state === "joined") run(() => changeMemberRoleAction(selected.id, role), t.saved);
    else invite(selected.email, role);
  }

  const subtitle = (member: TeamMember) => {
    if (member.state === "expired") return <span className="text-alert">{t.inviteExpired}</span>;
    const invited = { admin: t.invitedAdmin, editor: t.invitedEditor, viewer: t.invitedViewer };
    const label = member.state === "invited" ? invited[member.role]
      : member.email.toLowerCase() === currentEmail.toLowerCase() && !isOwner
        ? format(t.you, { role: roles[member.role] }) : roles[member.role];
    return <span className="text-muted">{label}</span>;
  };
  const errorLine = error && <p data-testid="team-sheet-error" role="alert" className="text-alert [overflow-wrap:anywhere]">{error}</p>;
  const inviteOpen = overlay?.kind === "invite";
  const roleOpen = overlay?.kind === "role" && selected;
  const removeOpen = overlay?.kind === "remove" && selected;
  return <>
    <div className="flex items-center justify-between gap-4">
      <h1 className={accountHeading} tabIndex={-1} data-account-fallback>{t.team}</h1>
      {manage && <button type="button" data-testid="open-invite" data-account-main-button
        disabled={busy} onClick={event => openInvite(event.currentTarget)} className={`${accountPrimary} shrink-0 py-0 pr-[18px] pl-3.5`}>
        <Icon name="plus" />{t.invite}
      </button>}
    </div>
    <p data-testid="team-seat-usage" className="mt-1.5 text-base text-muted sm:text-[17px]">{seats}</p>
    <p role="status" data-testid="team-status" className="text-[15px] text-muted [overflow-wrap:anywhere] not-empty:mt-2">{status}</p>
    <ul className="mt-6 border-t border-line sm:mt-8">
      <li data-testid="team-owner" data-state="joined" className="flex min-h-12 items-center gap-3.5 border-b border-line py-3.5">
        <Avatar email={team.ownerEmail} index={0} />
        <MemberText email={team.ownerEmail} subtitle={<span className="text-muted">{isOwner ? format(t.you, { role: roles.owner }) : roles.owner}</span>} />
      </li>
      {team.members.map((member, index) => {
        const joined = member.state === "joined";
        const actions: RowMenuAction[] = [
          ...(!joined ? [{ label: t.resend, testId: "resend-member-invite", run: () => invite(member.email, member.role) }] : []),
          { label: t.changeRole, testId: "open-change-role", run: () => advance("role", member) },
          { label: joined ? t.removeFromTeam : t.cancelInvite, testId: "remove-member", danger: true, run: () => advance("remove", member) },
        ];
        const menuOpen = overlay?.kind === "menu" && overlay.memberId === member.id;
        return <li key={member.id} data-testid="team-member" data-role={member.role} data-state={member.state}
          className="flex min-h-12 items-center gap-3.5 border-b border-line py-3.5">
          <Avatar email={member.email} index={index + 1} />
          <MemberText email={member.email} subtitle={subtitle(member)} member />
          {manage && <RowMenu testId="member-menu" open={menuOpen} onOpen={button => openMenu(member, button)} onClose={close}
            label={format(t.options, { email: member.email })} name={member.email} subtitle={subtitle(member)} actions={actions}
            closeText={closeText} busy={busy} error={menuOpen ? error : undefined} />}
        </li>;
      })}
    </ul>

    {inviteOpen && <Sheet open onClose={close} label={t.inviteTitle} testId="invite-sheet" busy={busy} opener={opener}>
      <h2 className={accountSheetHeading}>{t.inviteTitle}</h2>
      <form data-testid="invite-member-form" onSubmit={submitInvite} className="flex flex-col gap-[18px]">
        <label className="flex flex-col gap-2 font-medium">{t.email}
          <input data-sheet-focus data-testid="invite-member-email" name="email" type="email" required maxLength={254}
            autoComplete="off" placeholder="name@company.com" value={email} onChange={event => setEmail(event.target.value)}
            readOnly={busy} className={accountField} />
        </label>
        <RoleChoices value={role} onChange={setRole} t={t} roles={roles} busy={busy} />
        {errorLine}
        <div className={pair}>
          <button type="submit" data-testid="invite-member" disabled={busy} className={accountPrimary}>{t.sendInvite}</button>
          <button type="button" data-testid="team-sheet-close" disabled={busy} onClick={close} className={accountQuiet}>{closeText}</button>
        </div>
      </form>
    </Sheet>}

    {roleOpen && <Sheet open onClose={close} label={t.changeRole} testId="change-role-sheet" busy={busy} opener={opener}>
      <h2 className={accountSheetHeading}>{t.changeRole}</h2>
      <form onSubmit={submitRole} className="flex flex-col gap-[18px]">
        <RoleChoices value={role} onChange={setRole} t={t} roles={roles} busy={busy} focus />
        {errorLine}
        <div className={pair}>
          <button type="submit" data-testid="change-member-role" disabled={busy} className={accountPrimary}>{t.save}</button>
          <button type="button" data-testid="team-sheet-close" disabled={busy} onClick={close} className={accountQuiet}>{closeText}</button>
        </div>
      </form>
    </Sheet>}

    {removeOpen && <Sheet open onClose={close} label={selected.state === "joined" ? t.removeTitle : t.cancelInviteTitle}
      testId="remove-member-question" busy={busy} opener={opener}>
      <h2 className={accountSheetHeading}>{selected.state === "joined" ? t.removeTitle : t.cancelInviteTitle}</h2>
      <p className="text-muted [overflow-wrap:anywhere]">{format(selected.state === "joined" ? t.removeText : t.cancelInviteText, { email: selected.email })}</p>
      {errorLine}
      <div className={pair}>
        <button type="button" data-testid="remove-member-yes" disabled={busy} className={accountDanger}
          onClick={() => run(() => removeMemberAction(selected.id), t.saved)}>{selected.state === "joined" ? t.remove : t.cancelInvite}</button>
        <button type="button" data-sheet-focus data-testid="remove-member-keep" disabled={busy} onClick={close} className={accountQuiet}>{t.keep}</button>
      </div>
    </Sheet>}
  </>;
}
