"use client";

import Link from "next/link";
import type {PageEditorMessages} from "@/messages/page-editor";
import {restorePurpose} from "./page-actions";
import {isPagePurpose,type PagePurpose} from "@/modules/pages";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, useEffect, useTransition, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/app/_components/icon";
import { Sheet } from "@/app/_components/account/sheet";
import { RowMenu } from "@/app/_components/account/row-menu";
import { accountHeading, accountField, accountPrimary, accountQuiet, accountPair, accountSheetHeading } from "@/app/_components/chrome-classes";
import { StyledPicture } from "@/app/_components/style/styled-code";
import { PrintBar } from "@/app/_components/generator/download-bar";
import { downloadStyledPng, downloadStyledSvg } from "@/app/_lib/styled-download";
import { createMatrix, styleEcc } from "@/modules/qr-render";
import { format } from "@/modules/i18n";
import type { CodeLabel, CodeLabels } from "@/modules/codes";
import type { DashboardMessages } from "@/messages/dashboard";
import type { DashboardTeamMessages } from "@/messages/dashboard-team";
import type { DomainsMessages } from "@/messages/domains";
import type { GeneratorMessages } from "@/messages/generator";
import type { CodeStyleMessages } from "@/messages/code-style";
import type { Messages } from "@/modules/i18n";
import type siteEn from "@/messages/site/en";
import { ScreenLink } from "./code-screen";
import { ContentFields, type CardCode } from "../../code-card";
import { saveCode, setArchived } from "../../actions";
import { saveOrganization } from "../../organization-actions";
import { assignCodeToClientAction, startTransferAction, cancelTransferAction } from "../../workspace-actions";
import { setCodeAddress } from "../../domains/actions";

type Copy = Messages<typeof siteEn>["dashboardUi"];
type View = "menu" | "edit" | "print" | "labels" | "client" | "domain" | "transfer";
const row = "flex min-h-[56px] min-w-0 items-center justify-between gap-3 border-t border-line py-3.5 text-[17px] no-underline";
const quiet = "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1 font-medium text-evergreen-deep disabled:opacity-50";
export function CodeDetail({ code, t, copy, generator, team, domains, design, labels, assigned, client, hosts, currentHost,
  transfer, transferable, editable, switchable, pageCode = false, editor,editorHref,oldDestination,purposes,pictureAlt, designHref }: {
  code: CardCode; t: DashboardMessages; copy: Copy; generator: GeneratorMessages; team: DashboardTeamMessages; domains: DomainsMessages;
  design: CodeStyleMessages; labels: CodeLabel[]; assigned: CodeLabels; client: { current: string | null; name?: string; options: { id: string; name: string; archived: boolean }[]; included: boolean };
  hosts: string[]; currentHost: string | null; transfer?: { id: string; text: string }; transferable: boolean; editable: boolean; switchable: boolean;
  purposes?: {current:PagePurpose|"link";summary:string;forms:boolean;booking:boolean;confirmation?:string}; pictureAlt: string; designHref: string; pageCode?: boolean; editor:PageEditorMessages;editorHref:string;oldDestination:string;
}) {
  const router=useRouter();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState("");
  const designSaved = useSearchParams().get("designSaved") === "1";
  const previous = useSearchParams().get("previous");
  const confirmation = useSearchParams().get("confirmation");
  const [confirmationNotice]=useState(purposes?.confirmation);
  const [undo,setUndo] = useState<PagePurpose|"link"|null>(()=>previous==="link"||isPagePurpose(previous)?previous:null);
  const [status, setStatus] = useState(undo ? editor.purpose.switched : designSaved ? design.designSaved : "");
  useEffect(()=>{
    if(previous||confirmation){const url=new URL(location.href);url.searchParams.delete("previous");url.searchParams.delete("confirmation");history.replaceState(null,"",url);}
  },[previous,confirmation]);
  const [busy, start] = useTransition();
  const inFlight = useRef(false);
  const opener = useRef<HTMLElement | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const matrix = useMemo(() => createMatrix(code.qrText, styleEcc(code.style, "Q")), [code.qrText, code.style]);
  const name = code.name ?? code.slug;
  const active = code.status === "active";
  const working = active || code.status === "archived";
  const statusText = ({ active: t.works, archived: copy.archivedStatus, blocked: copy.blocked, refunded: copy.refunded, disputed: copy.disputed } as Record<string, string>)[code.status];
  const destination = code.content ? `${generator.kinds[code.content.kind]}: ${code.content.summary}` : code.destination;
  const canClient = editable && (client.included || !!client.current);
  const canDomain = editable && (hosts.length > 0 || !!currentHost);
  function close() { if (!inFlight.current) { setView(null); setError(""); } }
  function show(next: View, button?: HTMLElement) { if (!inFlight.current) { if (button) opener.current = button; setView(next); setError(""); setStatus(""); setUndo(null); } }
  function run(action: () => Promise<string | undefined>, success: string) {
    if (inFlight.current) return;
    inFlight.current = true; setError(""); setStatus("");
    start(async () => {
      try {
        const failed = await action();
        if (failed) setError(failed);
        else { setView(null); setStatus(success); }
      } catch { setError(t.failed); }
      finally { inFlight.current = false; }
    });
  }
  async function copyLink() {
    if (timer.current) clearTimeout(timer.current);
    try { await navigator.clipboard.writeText(code.link); setCopyState("copied"); timer.current = setTimeout(() => setCopyState("idle"), 2000); }
    catch { setCopyState("failed"); }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (view === "edit") {
      const prior=purposes?.current;
      const switching=prior && prior!=="link";
      run(async () => { const r = await saveCode(code.id, {}, form); if(r.saved && switching)setUndo(prior); return r.saved ? undefined : r.error ?? t.failed; }, switching ? editor.purpose.switched : copy.saved);
    }
    if (view === "labels") run(async () => { const r = await saveOrganization(code.id, {}, form); return r.result === "saved" ? undefined : t[r.result ?? "failed"]; }, t.saved);
    if (view === "client") run(async () => { const r = await assignCodeToClientAction(code.id, String(form.get("client") ?? "") || null); return r.ok ? undefined : r.error ?? t.failed; }, team.saved);
    if (view === "domain") run(async () => { const r = await setCodeAddress(code.id, {}, form); return r.done ? undefined : r.error ? domains.errors[r.error] : t.failed; }, domains.addressSaved);
    if (view === "transfer") run(async () => { const r = await startTransferAction(code.id, {}, form); return r.ok ? undefined : r.error ?? t.failed; }, team.saved);
  }
  function undoSwitch(){
    if(!undo)return;
    const prior=undo;
    run(async()=>{
      if(prior==="link"){
        const form=new FormData();form.set("destination",oldDestination);form.set("name",code.name??"");
        const r=await saveCode(code.id,{},form);if(!r.saved)return r.error??t.failed;
      }else{
        const r=await restorePurpose(code.id,prior);
        if("error" in r)return r.error==="changedElsewhere"?editor.error.changedElsewhere:t.failed;
      }
      setUndo(null);router.refresh();return undefined;
    },editor.purpose.undone);
  }
  function choose(kind:PagePurpose|"link",button:HTMLElement){
    if(kind==="link")show("edit",button);
    else router.push(editorHref+"?purpose="+kind);
  }
  const actions = [
    ...(editable ? [{ label: t.folderTags, testId: "organize-code", run: () => show("labels") }] : []),
    ...(canClient ? [{ label: team.clientLabel, testId: "code-client-toggle", run: () => show("client") }] : []),
    ...(canDomain ? [{ label: domains.addressLabel, testId: "code-address-toggle", run: () => show("domain") }] : []),
    ...(transferable ? [{ label: team.transfer, testId: "transfer-code", run: () => show("transfer") }] : []),
    ...(editable ? [{ label: active ? copy.archive : copy.restore, testId: "archive-code", run: () => run(async () => { await setArchived(code.id, active); return undefined; }, t.saved) }] : []),
  ];
  const menuName = format(team.clientOptions, { name });
  const title = view === "edit" ? (code.content ? copy.editContent : t.editTitle) : view === "print" ? copy.pdfPrint :
    view === "labels" ? t.folderTags : view === "client" ? team.clientLabel : view === "domain" ? domains.addressLabel : team.transfer;
  const button = (label: string, testId: string, next: View, icon?: ReactNode) => <button type="button" className={quiet} data-testid={testId}
    aria-haspopup="dialog" onClick={e => show(next, e.currentTarget)}>{icon}{label}</button>;
  const labelsText = <div className="text-sm text-muted [overflow-wrap:anywhere]">
    <span data-testid="code-folder">{assigned.folderName ?? t.noFolder}</span>{client.name && <> · <span data-testid="code-client">{client.name}</span></>}
    {!client.name && <span data-testid="code-client" className="sr-only">{team.noClient}</span>}
    <span data-testid="code-tags" className="block">{assigned.tagNames.join(", ") || t.noTags}</span>
  </div>;
  const picture=<div className={`${switchable?"order-3":"order-2"} flex flex-col items-center gap-4 min-[860px]:col-start-1 min-[860px]:row-span-3 min-[860px]:row-start-1`}>
        <div data-testid="compact-qr" className="w-full max-w-[264px] sm:max-w-[320px]"><StyledPicture matrix={matrix} style={code.style} label={pictureAlt} /></div>
        <div className="flex w-full flex-wrap gap-2.5">
          <button type="button" data-testid="download-png" className={`${accountPrimary} min-h-14 flex-1`} onClick={() => void downloadStyledPng(matrix, code.style, `qr-${code.slug}.png`)}><Icon name="download" />{generator.download.png}</button>
          <button type="button" data-testid="download-svg" className={`${accountQuiet} min-h-14`} onClick={() => downloadStyledSvg(matrix, code.style, `qr-${code.slug}.svg`)}>{generator.download.svg}</button>
        </div>
      </div>;
  return <>
    <div className="grid gap-5 min-[860px]:grid-cols-[320px_minmax(0,1fr)] min-[860px]:grid-rows-[auto_auto_1fr] min-[860px]:gap-x-16">
      <div className="order-1 min-w-0 min-[860px]:col-start-2 min-[860px]:row-start-1">
        <div className="flex items-start justify-between gap-2">
          <h1 className={accountHeading}>{name}</h1>
          {actions.length > 0 && <RowMenu open={view === "menu"} onOpen={b => show("menu", b)} onClose={close} label={menuName} name={name}
            subtitle={labelsText} desktopSubtitle={labelsText} actions={actions} closeText={copy.close} testId="code-menu" busy={busy} error={error} />}
        </div>
        <p data-testid="code-status" className={`mt-2 flex items-center gap-1 font-semibold ${active ? "text-evergreen-deep" : working ? "text-muted" : "text-alert"}`}>
          {active && <Icon name="check" />}{statusText}
        </p>
        <p role="status" data-testid="code-page-status" className={`mt-3 empty:hidden ${status===editor.purpose.switched||status===editor.purpose.undone?"flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink px-4 py-3 text-white":"text-muted"}`} data-state={status ? "saved" : "idle"}>{status}{undo && status===editor.purpose.switched && <button type="button" data-testid="purpose-undo" disabled={busy} className="min-h-11 px-2 font-semibold text-aqua-soft underline" onClick={undoSwitch}>{editor.purpose.undo}</button>}</p>
        {confirmationNotice&&<p role="status" className="mt-2 text-muted [overflow-wrap:anywhere]">{confirmationNotice}</p>}
      </div>
      {!switchable&&picture}
      <div className={`${switchable?"order-2":"order-3"} min-w-0 min-[860px]:col-start-2 min-[860px]:row-start-2`}>
        {transfer && <div data-testid="open-transfer" className="mb-3 flex flex-wrap items-center justify-between gap-1 text-[15px] text-muted">
          <span className="min-w-0 [overflow-wrap:anywhere]">{transfer.text}</span>
          <button type="button" data-testid="cancel-transfer" className={quiet} disabled={busy} onClick={() => run(async () => {
            const r = await cancelTransferAction(transfer.id); return r.ok ? undefined : r.error ?? t.failed;
          }, t.saved)}>{team.cancelTransfer}</button>
        </div>}
        {error && !view && <p role="alert" className="text-alert">{error}</p>}
        {switchable && purposes ? <fieldset data-testid="code-kind-choice" className="min-w-0 pb-3.5">
          <legend className="sr-only">{editor.kind.question}</legend>
          <p aria-hidden="true" className="mb-3 font-semibold">{editor.kind.question}</p>
          <div className="grid grid-cols-6 gap-2 min-[860px]:grid-cols-5">
            {(["link","form","book","news","pay"] as const).filter(kind=>kind==="form"?purposes.forms:kind==="book"?purposes.booking:true).map((kind,i)=>{
              const chosen=purposes.current===kind;
              return <button key={kind} type="button" data-testid={`code-kind-${kind}`} aria-pressed={chosen}
                className={`col-span-2 ${i>=3?"col-span-3":""} min-[860px]:col-span-1 flex min-h-[76px] min-[860px]:min-h-[88px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2 text-center text-sm font-semibold [overflow-wrap:anywhere] ${chosen?"border-evergreen bg-aqua-soft ring-1 ring-evergreen":"border-line-strong hover:bg-quiet"}`}
                onClick={e=>choose(kind,e.currentTarget)}><Icon name={{link:"link",form:"mail",book:"calendar",news:"receipt",pay:"card"}[kind] as "link"|"mail"|"calendar"|"receipt"|"card"} className="text-evergreen-deep"/><span className="min-w-0 max-w-full">{editor.purpose.tile[kind]}</span></button>;
            })}
          </div>
          <div className="mt-4 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl bg-aqua-soft p-4">
            <div className="min-w-0 flex-1"><p className="flex items-center gap-1 text-sm font-semibold text-evergreen-deep"><Icon name="check"/>{editor.choose.now}</p><p className="[overflow-wrap:anywhere]">{purposes.summary}</p></div>
            <div className="shrink-0 rounded-xl bg-white px-4">{purposes.current==="link"?button(t.edit,"edit-code","edit"):<Link className={quiet} data-testid="edit-page" href={editorHref+"?purpose="+purposes.current}>{t.edit}</Link>}</div>
          </div>
        </fieldset> : <div className={row}>
          <div className="min-w-0"><p className="text-[15px] text-muted">{copy.opens}</p><p className="[overflow-wrap:anywhere]">{destination}</p></div>
          {editable && (pageCode?<Link className={quiet} data-testid="edit-page" href={editorHref}>{t.edit}</Link>:button(t.edit, "edit-code", "edit"))}
        </div>}
      </div>
      {switchable&&picture}
      <div className="order-4 min-w-0 min-[860px]:col-start-2 min-[860px]:row-start-3">
        <div className={row}>
          <div className="min-w-0"><p className="text-[15px] text-muted">{copy.short}</p><p className="select-text [overflow-wrap:anywhere]">{copyState === "failed" ? code.link : <><span aria-hidden="true">{code.link.replace(/^https?:\/\//, "")}</span><span className="sr-only select-none">{code.link}</span></>}</p></div>
          <button type="button" data-testid="copy-short-link" aria-label={copyState === "copied" ? copy.copied : copy.copyLink} onClick={() => void copyLink()} className={quiet}><Icon name="copy" />{copyState === "copied" ? copy.copied : t.copy}</button>
        </div>
        <p role="status" className={copyState === "failed" ? "text-sm text-alert" : "sr-only"}>{copyState === "failed" ? copy.copyFailed : copyState === "copied" ? copy.copied : ""}</p>
        <Link data-testid="code-scans" href={code.scans.href} className={row}><span>{code.scans.linkText}</span><span className="ml-auto text-right text-[15px] text-muted">{code.scans.label}</span><Icon name="chevron-right" className="text-muted" /></Link>
        {editable && <ScreenLink data-testid="design-code" href={designHref} aria-label={design.changeDesign} className={row}>{copy.design}<Icon name="chevron-right" className="text-muted" /></ScreenLink>}
        <button type="button" data-testid="print-sizes" aria-haspopup="dialog" onClick={e => show("print", e.currentTarget)} className={`${row} w-full border-b text-left`}>{copy.pdfPrint}<Icon name="chevron-right" className="text-muted" /></button>
        {!editable && <div className="mt-4">{labelsText}</div>}
      </div>
    </div>
    {view && view !== "menu" && <Sheet key={view} open onClose={close} label={title} testId={`code-${view}-sheet`} busy={busy} opener={opener}>
      <h2 className={accountSheetHeading}>{title}</h2>
      {view === "print" ? <><PrintBar matrix={matrix} style={code.style} filename={`qr-${code.slug}`} m={generator.download} compact /><button type="button" className={accountQuiet} onClick={close}>{copy.close}</button></>
        : <form onSubmit={submit} className="flex flex-col gap-4" noValidate={view === "edit"} data-testid={view === "labels" ? "assign-labels" : undefined}>
          {view === "edit" && <>
            {purposes && purposes.current!=="link" && <><p>{format(editor.purpose.stillOpens,{name:editor.purpose.tile[purposes.current]})}</p>{!oldDestination&&<p>{editor.choose.linkEmpty}</p>}</>}
            {code.content ? <ContentFields content={code.content} m={generator} /> : <label className="flex flex-col gap-1 font-medium">{t.linkLabel}<input data-testid="code-destination" name="destination" type="url" defaultValue={pageCode?oldDestination:code.destination??""} className={accountField} /></label>}
            <label className="flex flex-col gap-1 font-medium">{copy.name}<input data-testid="code-name" name="name" maxLength={120} defaultValue={code.name ?? ""} className={accountField} /></label>
            <p className="text-sm text-muted">{copy.same}</p>
          </>}
          {view === "labels" && <>
            <label className="flex flex-col gap-1 font-medium">{t.folderFilter}<select data-testid="assign-folder" name="folder" className={accountField} defaultValue={assigned.folderId ?? ""}>
              <option value="">{t.noFolder}</option>{labels.filter(l => l.kind === "folder").map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select></label>
            {labels.some(l => l.kind === "tag") && <fieldset><legend>{t.tags}</legend>{labels.filter(l => l.kind === "tag").map(l => <label key={l.id} className="flex min-h-11 items-center gap-2 [overflow-wrap:anywhere]"><input type="checkbox" className="size-5 accent-evergreen" name="tags" value={l.id} data-testid={`assign-tag-${l.id}`} defaultChecked={assigned.tagIds.includes(l.id)} />{l.name}</label>)}</fieldset>}
          </>}
          {view === "client" && <label className="flex flex-col gap-1 font-medium">{team.clientLabel}<select name="client" data-testid="assign-client" defaultValue={client.current ?? ""} className={accountField}>
            <option value="">{team.noClient}</option>{client.current && !client.options.some(c => c.id === client.current) && <option value={client.current} disabled>{team.clientLabel}</option>}{client.options.filter(c => client.included && !c.archived || c.id === client.current).map(c => <option key={c.id} value={c.id} disabled={c.archived || !client.included}>{c.name}</option>)}
          </select></label>}
          {view === "domain" && <><label className="flex flex-col gap-1 font-medium">{domains.addressLabel}<select data-testid="code-address" name="linkHost" defaultValue={currentHost ?? ""} className={accountField}><option value="">ltqr.net</option>{[...new Set([...(currentHost ? [currentHost] : []), ...hosts])].map(h => <option key={h} value={h}>{h}</option>)}</select></label><p className="text-muted">{domains.addressHelp}</p></>}
          {view === "transfer" && <><p className="text-muted">{team.transferNote}</p><label className="flex flex-col gap-1 font-medium">{team.email}<input data-testid="transfer-email" name="email" type="email" required maxLength={254} className={accountField} /></label></>}
          {error && <p role="alert" data-testid={view === "edit" ? "save-status" : view === "labels" ? "organization-status" : view === "domain" ? "code-address-status" : "workspace-action-status"} data-state="error" className="text-alert">{error}</p>}
          <div className={accountPair}>
            <button type="submit" className={accountPrimary} disabled={busy} data-testid={{ edit:"save-code",labels:"save-organization",client:"save-client-assignment",domain:"code-address-save",transfer:"send-transfer" }[view]}>{view === "transfer" ? team.sendTransfer : view==="edit" && purposes && purposes.current!=="link" ? editor.purpose.saveSwitch : copy.save}</button>
            <button data-testid={view === "edit" ? "close-edit" : undefined} type="button" disabled={busy} className={accountQuiet} onClick={close}>{copy.close}</button>
          </div>
        </form>}
    </Sheet>}
  </>;
}
