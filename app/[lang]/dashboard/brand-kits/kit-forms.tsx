"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Sheet } from "@/app/_components/account/sheet";
import { accountDanger, accountField, accountHeading, accountPair, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { StyledPicture } from "@/app/_components/style/styled-code";
import { createMatrix, styleEcc } from "@/modules/qr-render";
import { KIT_NAME_MAX, type BrandKit, type KitView } from "@/modules/brand-kits";
import { format } from "@/modules/i18n";
import type { CodeStyleMessages } from "@/messages/code-style";
import type { BrandKitMessages } from "@/messages/brand-kits";
import { createKit, renameKit, deleteKit, type KitActionState } from "../actions";
import { KitDesigner, sample } from "./kit-designer";

type Open = { kind: "kit" | "rename" | "delete"; kit: BrandKit };
function Picture({ kit, width }: { kit: BrandKit; width?: number }) {
  return <StyledPicture matrix={createMatrix(sample, styleEcc(kit.style, "Q"))} style={kit.style} label={kit.name} maxWidth={width} className="rounded-lg" />;
}
export function KitsBoard({ view, creating, t, design, href, usage }: { view: KitView; creating: boolean; t: BrandKitMessages; design: CodeStyleMessages; href: string; usage: string }) {
  const router = useRouter();
  const [open, setOpen] = useState<Open | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [busy, start] = useTransition();
  const inFlight = useRef(false);
  const opener = useRef<HTMLElement | null>(null);
  const canCreate = view.editable && view.kits.length < view.limit;
  function close() { if (!inFlight.current) { setOpen(null); setError(""); } }
  function run(action: () => Promise<KitActionState>, success: string, created = false) {
    if (inFlight.current) return;
    inFlight.current = true;
    setError("");
    start(async () => {
      try {
        const result = await action();
        if (result.error) setError(t.errors[result.error]);
        else if (result.saved) {
          setStatus(success); setOpen(null);
          if (created) router.replace(href);
        } else setError(t.errors.failed);
      } catch { setError(t.errors.failed); }
      finally { inFlight.current = false; }
    });
  }
  function submit(e: FormEvent<HTMLFormElement>, kit?: BrandKit) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(() => kit ? renameKit(kit.id, {}, form) : createKit({}, form), kit ? t.renamed : t.saved, !kit);
  }
  const alert = error && <p role="alert" className="text-alert [overflow-wrap:anywhere]">{error}</p>;
  const closeButton = <button type="button" className={accountQuiet} disabled={busy} onClick={close}>{design.close}</button>;
  if (creating) return <>
    <Link href={href} className="mb-4 hidden min-h-11 items-center gap-1 font-medium text-muted no-underline sm:inline-flex"><Icon name="chevron-left" />{t.heading}</Link>
    <h1 className={`sr-only sm:not-sr-only ${accountHeading}`}>{t.newKit}</h1>
    <form data-testid="brand-kit-create-form" className="sm:mt-6" onSubmit={e => submit(e)}>
      <KitDesigner t={t} design={design}>
        <label className="flex flex-col gap-2 text-sm font-medium">{t.name}<input data-testid="brand-kit-name" name="kitName" required maxLength={KIT_NAME_MAX} className={accountField} /></label>
        {alert}
        <button data-testid="brand-kit-create" disabled={busy} className={`${accountPrimary} min-h-14 w-full`}>{busy ? t.saving : t.saveKit}</button>
      </KitDesigner>
    </form>
  </>;
  return <>
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
      <h1 className={accountHeading} tabIndex={-1} data-account-fallback>{t.heading}</h1>
      {canCreate && <Link href={`${href}?new=1`} data-testid="brand-kit-new" data-account-main-button className={accountPrimary} onClick={() => { setError(""); setStatus(""); }}><Icon name="plus" />{t.newKit}</Link>}
    </div>
    <p data-testid="brand-kit-usage" className="mt-2 text-muted">{usage}</p>
    {!view.editable ? <p className="mt-2 text-muted">{t.readOnly}</p> : !canCreate && <p data-testid="brand-kit-limit" className="mt-2 text-muted">{t.full}</p>}
    <p role="status" data-testid="kits-status" className="text-evergreen-deep empty:h-0">{status}</p>
    {view.kits.length === 0 ? <p className="mt-7 text-muted">{t.empty}</p> : <ul className="mt-7 grid grid-cols-2 gap-x-3.5 gap-y-[22px] sm:grid-cols-4 sm:gap-x-6 sm:gap-y-7">
      {view.kits.map(kit => <li key={kit.id} data-testid="brand-kit-row" className="min-w-0">
        {view.editable ? <button type="button" data-testid="brand-kit-open" className="flex w-full cursor-pointer flex-col gap-3 text-left" aria-label={format(t.options, { name: kit.name })} onClick={e => { opener.current = e.currentTarget; setError(""); setOpen({ kind: "kit", kit }); }}>
          <span className="flex w-full justify-center rounded-[18px] bg-quiet p-[22px] sm:p-[26px]"><Picture kit={kit} /></span>
          <span data-testid="brand-kit-title" className="font-semibold [overflow-wrap:anywhere]">{kit.name}</span>
        </button> : <div className="flex flex-col gap-3"><div className="flex justify-center rounded-[18px] bg-quiet p-[22px] sm:p-[26px]"><Picture kit={kit} /></div><span data-testid="brand-kit-title" className="font-semibold [overflow-wrap:anywhere]">{kit.name}</span></div>}
      </li>)}
    </ul>}
    {open?.kind === "kit" && <Sheet open onClose={close} label={open.kit.name} testId="brand-kit-sheet" opener={opener}>
      <div className="flex justify-center rounded-[20px] bg-quiet p-7"><Picture kit={open.kit} width={170} /></div>
      <h2 className={accountSheetHeading}>{open.kit.name}</h2>
      <div className="flex flex-col">
        <button type="button" data-testid="brand-kit-open-rename" className="min-h-[52px] cursor-pointer text-left font-medium" onClick={() => { setName(open.kit.name); setOpen({ ...open, kind: "rename" }); }}>{t.rename}</button>
        <button type="button" data-testid="brand-kit-delete" className="min-h-[52px] cursor-pointer text-left font-medium text-alert" onClick={() => setOpen({ ...open, kind: "delete" })}>{t.delete}</button>
      </div>{closeButton}
    </Sheet>}
    {open?.kind === "rename" && <Sheet open onClose={close} label={t.rename} testId="brand-kit-rename-sheet" busy={busy} opener={opener}>
      <h2 className={accountSheetHeading}>{t.rename}</h2>
      <form className="flex flex-col gap-4" onSubmit={e => submit(e, open.kit)}>
        <label className="flex flex-col gap-2 text-sm font-medium">{t.name}<input data-testid="brand-kit-rename-name" name="kitName" value={name} onChange={e => setName(e.target.value)} required maxLength={KIT_NAME_MAX} className={accountField} /></label>
        {alert}
        <div className={accountPair}><button data-testid="brand-kit-rename" className={accountPrimary} disabled={busy}>{t.saveName}</button>{closeButton}</div>
      </form>
    </Sheet>}
    {open?.kind === "delete" && <Sheet open onClose={close} label={format(t.deleteTitle, { name: open.kit.name })} testId="brand-kit-delete-question" busy={busy} opener={opener}>
      <h2 className={accountSheetHeading}>{format(t.deleteTitle, { name: open.kit.name })}</h2>
      <p>{t.deleteText}</p>{alert}
      <div className={accountPair}>
        <button type="button" className={accountDanger} data-testid="brand-kit-delete-yes" disabled={busy} onClick={() => run(() => deleteKit(open.kit.id, {}, new FormData()), t.deleted)}>{t.delete}</button>
        <button type="button" className={accountQuiet} data-testid="brand-kit-delete-keep" data-sheet-focus disabled={busy} onClick={close}>{t.keep}</button>
      </div>
    </Sheet>}
  </>;
}
