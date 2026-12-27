"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Sheet, restoreAccountFocus } from "./sheet";
import { accountDanger, accountField, accountPair, accountPrimary, accountQuiet, accountSheetHeading } from "../chrome-classes";
import { Icon, type IconName } from "../icon";
import { format } from "@/modules/i18n";
import { LABEL_MAX_LENGTH, type CodeLabel, type LabelKind } from "@/modules/codes";
import type { DashboardMessages } from "@/messages/dashboard";
import { saveLabel } from "@/app/[lang]/dashboard/organization-actions";

const media = "(min-width: 640px)";
function subscribe(callback: () => void) {
  const match = window.matchMedia(media);
  match.addEventListener("change", callback);
  return () => match.removeEventListener("change", callback);
}
const isDesktop = () => window.matchMedia(media).matches;
const row = "flex min-h-[50px] w-full min-w-0 items-center justify-between gap-2 text-start text-[17px] font-medium no-underline [overflow-wrap:anywhere]";

const menuGroup = "overflow-hidden rounded-2xl bg-white [&>:not(:last-child)>span]:border-b [&>:not(:last-child)>span]:border-line";
const menuRow = "flex min-h-12 w-full min-w-0 cursor-pointer items-center gap-[14px] px-[14px] text-start text-[17px] font-medium leading-tight text-ink no-underline hover:bg-ground active:bg-ground focus-visible:outline-offset-[-3px]";
const rowBody = "flex min-h-12 min-w-0 flex-1 items-center gap-2.5 py-1";
const rowIcon = "size-[21px]! text-evergreen";
const arrow = "size-[18px]! text-muted";

type MenuLink = { href: string; label: string; testId: string; icon: IconName; note?: string };
type LabelEdit = { kind: LabelKind; label?: CodeLabel; confirm?: boolean };

export function AccountMenu({ t, email, closeText, saveText, links, receipts, signOut, signOutAction, language, subscription,
  switcher, labels, download, root, languageLabel }: {
  t: DashboardMessages; email: string; closeText: string; saveText: string; links: MenuLink[];
  receipts?: MenuLink; signOut: string; signOutAction: string; language: ReactNode; languageLabel: string; subscription?: ReactNode;
  switcher?: ReactNode; labels?: CodeLabel[]; download: ReactNode; root: boolean;
}) {
  const desktop = useSyncExternalStore(subscribe, isDesktop, () => false);
  const [view, setView] = useState<"menu" | "labels" | "download" | null>(null);
  const [edit, setEdit] = useState<LabelEdit | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, start] = useTransition();
  const inFlight = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const latest = useRef({ view, busy });
  useLayoutEffect(() => { latest.current = { view, busy }; }, [view, busy]);

  function close() { if (!inFlight.current) { setView(null); setEdit(null); setError(""); } }
  function show(next: typeof view) { if (!inFlight.current) { setView(next); setEdit(null); setError(""); } }
  useEffect(() => {
    const openHash = () => {
      if (root && window.location.hash === "#your-data") {
        setView("download");
        // Clear history fragment without scrolling so the same link can be activated again.
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      }
    };
    openHash();
    window.addEventListener("hashchange", openHash);
    return () => window.removeEventListener("hashchange", openHash);
  }, [root, pathname]);
  useLayoutEffect(() => {
    if (view !== "menu" || !desktop || !panel.current || !trigger.current) return;
    const node = panel.current, button = trigger.current;
    const dismiss = () => { if (!latest.current.busy) setView(null); };
    const outside = (e: PointerEvent) => { if (e.target instanceof Node && !node.contains(e.target) && !button.contains(e.target)) dismiss(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); dismiss(); } };
    // As in RowMenu: a late scroll event from before the tap must not close the menu.
    const openedAt = button.getBoundingClientRect().top;
    const scroll = (e: Event) => {
      if (!(e.target instanceof Node && node.contains(e.target)) && Math.abs(button.getBoundingClientRect().top - openedAt) > 4) dismiss();
    };
    node.querySelector<HTMLElement>("button, a, select")?.focus({ preventScroll: true });
    // The panel covers a part of the page. What lies half under it can be neither tapped by mistake
    // nor reached with the keyboard while the panel is open; a tap there only closes the panel.
    const covered = Array.from(document.querySelectorAll<HTMLElement>("main:not([inert])"));
    for (const main of covered) main.inert = true;
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", key); document.addEventListener("scroll", scroll, true);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", key); document.removeEventListener("scroll", scroll, true); for (const main of covered) main.inert = false; restoreAccountFocus(button); };
  }, [view, desktop]);
  // The form that had the focus is gone after Save or Close. Without a focus inside the sheet,
  // Escape no longer closes it, so the focus goes to the title of the list.
  const listTitle = useRef<HTMLHeadingElement>(null);
  const editing = edit !== null;
  const wasEditing = useRef(false);
  useLayoutEffect(() => {
    if (wasEditing.current && !editing) listTitle.current?.focus({ preventScroll: true });
    wasEditing.current = editing;
  }, [editing]);
  function startEdit(value: LabelEdit) { setEdit(value); setName(value.label?.name ?? ""); setError(""); }
  function submitLabel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!edit || inFlight.current) return;
    const data = new FormData(event.currentTarget);
    if (edit.confirm) data.set("intent", "delete");
    inFlight.current = true;
    setError("");
    start(async () => {
      try {
        const result = await saveLabel(edit.kind, edit.label?.id ?? null, {}, data);
        if (result.result === "saved") { setStatus(t.saved); setEdit(null); }
        else setError(t[result.result ?? "failed"]);
      } catch { setError(t.failed); }
      finally { inFlight.current = false; }
    });
  }
  const rowContent = (icon: IconName, label: string, note?: string, chevron = true) => <>
    <Icon name={icon} className={rowIcon} />
    <span className={rowBody}>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{label}</span>
      {note && <span title={note} className="min-w-0 max-w-[48%] truncate text-right text-[15px] font-normal text-muted">{note}</span>}
      {chevron && <Icon name="chevron-right" className={arrow} />}
    </span>
  </>;
  const linkRow = (item: MenuLink) => <Link key={item.testId} href={item.href} data-testid={item.testId} onClick={close} className={menuRow}>
    {rowContent(item.icon, item.label, item.note)}
  </Link>;
  const menu = <div className="flex flex-col gap-2.5">
    <div className="flex min-h-11 items-center gap-2 pl-[14px]">
      <p className="min-w-0 flex-1 text-[15px] text-muted [overflow-wrap:anywhere]">{email}</p>
      {!desktop && <button type="button" data-testid="account-menu-close" aria-label={closeText} onClick={close} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted hover:bg-ground">
        <Icon name="close" className="size-[22px]!" />
      </button>}
    </div>
    {subscription && <div className={menuGroup}>{subscription}</div>}
    {switcher && <div className={`${menuGroup} min-w-0 p-3`} data-testid="account-menu-switcher">{switcher}</div>}
    <div className={`${menuGroup} sm:hidden`}>{links.map(linkRow)}</div>
    <div className={menuGroup}>
      {receipts && linkRow(receipts)}
      {labels && <button type="button" data-testid="manage-labels" className={menuRow} onClick={() => show("labels")}>{rowContent("folder", t.foldersAndTags)}</button>}
      <button type="button" data-testid="your-data-toggle" className={menuRow} onClick={() => show("download")}>{rowContent("download", t.downloadEverything)}</button>
      <div className={`${menuRow} relative focus-within:outline-3 focus-within:outline-evergreen focus-within:outline-offset-[-3px] [&>select]:outline-none!`}>
        <Icon name="language" className={rowIcon} />
        <span className="min-w-0 max-w-[35%] flex-1 [overflow-wrap:anywhere]">{languageLabel}</span>
        <span className="flex-1" />
        <Icon name="chevron-down" className={arrow} />
        {language}
      </div>
    </div>
    <form method="post" action={signOutAction} className={menuGroup}>
      <button type="submit" data-testid="sign-out" className={menuRow}>{rowContent("sign-out", signOut, undefined, false)}</button>
    </form>
  </div>;
  // The list refreshes after a saved label; that must not keep the sheet from closing.
  const locked = busy && !!edit;
  const closeButton = <button type="button" disabled={locked} className={accountQuiet} onClick={close}>{closeText}</button>;
  return <div className={`relative ml-auto shrink-0 ${root ? "" : "hidden sm:block"}`}>
    <button ref={trigger} type="button" data-testid="account-menu" aria-label={t.openAccount} aria-haspopup="dialog" aria-expanded={view !== null}
      onClick={() => view ? close() : show("menu")} className="flex size-11 items-center justify-center">
      <span className="grid size-10 place-items-center rounded-full bg-[#ddf3ef] font-display text-xl font-semibold text-ink sm:size-11">{email.charAt(0).toUpperCase()}</span>
    </button>
    {view === "menu" && (desktop ? <div ref={panel} role="dialog" aria-label={t.openAccount} data-testid="account-menu-sheet"
      className="absolute right-0 top-[calc(100%+8px)] z-30 max-h-[calc(100dvh-90px)] w-[340px] overflow-y-auto rounded-[20px] border border-line bg-quiet px-2.5 pt-1.5 pb-2.5 shadow-[0_12px_32px_rgb(11_42_59_/_0.16)]">{menu}</div>
      : <Sheet open onClose={close} label={t.openAccount} testId="account-menu-sheet" opener={trigger} accountMenu>{menu}</Sheet>)}
    {view === "labels" && <Sheet open onClose={close} label={t.foldersAndTags} testId="labels-sheet" busy={locked} opener={trigger}>
      {!edit ? <>
        <h2 ref={listTitle} tabIndex={-1} className={`${accountSheetHeading} outline-none!`}>{t.foldersAndTags}</h2>
        <p role="status" data-testid="organization-status" data-state={status ? "saved" : "idle"} className="empty:hidden text-muted">{status}</p>
        {(["folder", "tag"] as const).map(kind => <section key={kind}>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="font-semibold">{kind === "folder" ? t.folders : t.tags}</h3>
            <button type="button" data-testid={`new-${kind}`} onClick={() => startEdit({ kind })} className="flex min-h-11 items-center gap-1 font-medium text-evergreen-deep"><Icon name="plus" />{kind === "folder" ? t.newFolder : t.newTag}</button>
          </div>
          {labels?.filter(l => l.kind === kind).map(l => <button key={l.id} data-testid={`label-row-${l.id}`} type="button" className={`${row} border-t border-line`} onClick={() => startEdit({ kind, label: l })}>{l.name}<Icon name="chevron-right" className="text-muted" /></button>)}
        </section>)}
        {closeButton}
      </> : <form key={edit.confirm ? "confirm" : edit.label?.id ?? edit.kind} onSubmit={submitLabel} data-testid={edit.label ? `label-${edit.label.id}` : `create-${edit.kind}`} className="flex flex-col gap-[18px]">
        <h2 className={accountSheetHeading}>{edit.confirm && edit.label ? format(t.deleteLabelTitle, { name: edit.label.name }) : edit.label ? t.rename : edit.kind === "folder" ? t.newFolder : t.newTag}</h2>
        {edit.confirm ? <p>{t.deleteHint}</p> : <label className="flex flex-col gap-1 font-medium">{edit.kind === "folder" ? t.folderName : t.tagName}
          <input data-sheet-focus autoFocus data-testid="label-name" name="name" required maxLength={LABEL_MAX_LENGTH} value={name} onChange={e => setName(e.target.value)} className={accountField} /></label>}
        {error && <p role="alert" data-testid="organization-status" data-state="error" className="text-alert">{error}</p>}
        <div className={accountPair}>
          <button type="submit" data-testid={edit.confirm ? "confirm-delete-label" : "save-label"} disabled={busy} className={edit.confirm ? accountDanger : accountPrimary}>{edit.confirm ? t.remove : saveText}</button>
          <button type="button" data-sheet-focus={edit.confirm ? "" : undefined} autoFocus={!!edit.confirm} disabled={busy} className={accountQuiet} onClick={() => {setEdit(null); setError("");}}>{edit.confirm ? t.keep : closeText}</button>
        </div>
        {edit.label && !edit.confirm && <button type="button" data-testid="delete-label" className="min-h-11 font-medium text-alert" disabled={busy} onClick={() => setEdit({ ...edit, confirm: true })}>{t.remove}</button>}
      </form>}
    </Sheet>}
    {view === "download" && <Sheet open onClose={close} label={t.downloadEverything} testId="download-everything-sheet" opener={trigger}>
      <h2 className={accountSheetHeading}>{t.downloadEverything}</h2>{download}{closeButton}
    </Sheet>}
    {/* A stable anchor for old help and support URLs. */}
    {root && <span id="your-data" className="sr-only" />}
  </div>;
}
