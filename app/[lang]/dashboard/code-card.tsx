"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { saveCode, setArchived, type EditState } from "./actions";
import { CodePicture } from "@/app/_components/code-picture";
import { createMatrix, styleEcc, type QrStyle } from "@/modules/qr-render";
import { Icon } from "@/app/_components/icon";
import { StyledPicture } from "@/app/_components/style/styled-code";
import { PrintBar } from "@/app/_components/generator/download-bar";
import { CompactRow, rowClass } from "./compact-row";
import type en from "@/messages/site/en";
import type { Messages } from "@/modules/i18n";
import type { CodeStyleMessages } from "@/messages/code-style";
import { DesignEditor } from "./design-editor";
import { buttonPrimary, quietLinkClass, inputClass } from "@/app/_components/chrome-classes";
import type { GeneratorMessages } from "@/messages/generator";
import { getOutcome, type GeneratorInput, type Kind } from "@/app/_components/generator/kinds";
import { TypeForm } from "@/app/_components/generator/type-forms";

export interface CardCode {
  id: string;
  slug: string;
  name: string | null;
  destination: string | null;
  status: string;
  link: string;
  /** What the QR picture encodes; may differ from `link` only in letter case. */
  qrText: string;
  style: QrStyle;
  createdAt: string;
  /** Set for paid non-link codes (vCard, Wi-Fi…): the form fields and a one-line summary (ADR 0012). */
  content?: { kind: Exclude<Kind, "website">; input: GeneratorInput; summary: string };
  /** Scan count line and link to the stats page, texts ready from the server (analytics). */
  scans: { label: string; summary: string; href: string; linkText: string };
}

type DashboardCopy = Messages<typeof en>["dashboardUi"];

/** Fields of a non-link code, edited with the free generator's form. */
export function ContentFields({ content, m }: { content: NonNullable<CardCode["content"]>; m: GeneratorMessages }) {
  const [input, setInput] = useState<GeneratorInput>(content.input);
  const outcome = getOutcome(content.kind, input);
  return (
    <>
      <input type="hidden" name="kind" value={content.kind} />
      <input type="hidden" name="content" value={JSON.stringify({ [content.kind]: input[content.kind] })} />
      <TypeForm kind={content.kind} input={input} onChange={setInput} issue={"issue" in outcome ? outcome.issue : null} m={content.kind === "text" ? { ...m, fields: { ...m.fields, text: { ...m.fields.text, hint: m.paidTextHint } } } : m} />
    </>
  );
}

export function CodeCard({
  code,
  styleMessages,
  copy,
  generator,
  pictureAlt,
  children,
  canEdit,
}: {
  code: CardCode;
  styleMessages: CodeStyleMessages;
  copy: DashboardCopy;
  generator: GeneratorMessages;
  pictureAlt: string;
  children?: ReactNode;
  canEdit: boolean;
}) {
  const statusText: Record<string, string> = {
    active: copy.working, archived: copy.archivedStatus, blocked: copy.blocked, refunded: copy.refunded, disputed: copy.disputed,
  };
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const matrix = useMemo(() => createMatrix(code.qrText, styleEcc(code.style, "Q")), [code.qrText, code.style]);
  async function copyLink() {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code.link);
      setCopyState("copied");
      timer.current = setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("failed");
    }
  }
  const [editing, setEditing] = useState(false);
  const [designing, setDesigning] = useState(false);
  const [state, action, pending] = useActionState<EditState, FormData>(saveCode.bind(null, code.id), {});
  const working = code.status === "active" || code.status === "archived";
  const editable = canEdit && working;

  const destination = code.content ? `${generator.kinds[code.content.kind]}: ${code.content.summary}` : code.destination;
  const summary = (
    <span className="flex min-w-0 flex-1 flex-col text-start">
      <span className="break-words font-semibold leading-snug">{code.name ?? code.slug}</span>
      <span className="truncate text-sm font-normal text-muted">{code.content ? destination : destination?.replace(/^https:\/\//, "").replace(/\/$/, "")}</span>
      <span className={`text-sm font-normal ${working ? "text-muted" : "text-alert"}`}>
        <span aria-hidden="true" className={`me-1.5 inline-block size-2 rounded-full ${working ? "bg-evergreen" : "bg-alert"}`} />
        {statusText[code.status] ?? code.status} · {code.scans.summary}
      </span>
    </span>
  );
  return (
    <article data-testid="code-card" data-slug={code.slug} data-code-id={code.id} data-status={code.status}
      className="min-w-0 rounded-card border border-line bg-surface sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-x-5 sm:px-4 sm:pt-4">
      <h2 className="min-w-0 sm:col-start-2">
        <button type="button" data-testid="code-toggle" aria-expanded={open} aria-controls={`code-panel-${code.id}`}
          onClick={() => setOpen(value => !value)}
          className={`flex min-h-[82px] w-full cursor-pointer items-center gap-3 rounded-card py-3 text-start sm:hidden ${open ? "px-4" : "px-3"}`}>
          {!open && <span aria-hidden="true" className="size-14 shrink-0 overflow-hidden rounded-lg border border-line">
            <StyledPicture matrix={matrix} style={code.style} label="" className="max-h-full object-contain" />
          </span>}
          {summary}
          <Icon name="chevron-down" className={`text-muted ${open ? "rotate-180" : ""}`} />
        </button>
        <span className="hidden sm:flex">{summary}</span>
      </h2>
      <div id={`code-panel-${code.id}`} className={`${open ? "contents" : "hidden"} sm:contents`}>
        <div className="px-4 pb-3 sm:col-start-1 sm:row-start-1 sm:row-span-2 sm:px-0">
          <CodePicture text={code.qrText} filename={`qr-${code.slug}`} style={code.style} alt={pictureAlt} m={generator.download} compact />
        </div>
        <div data-testid={`code-details-${code.id}`} className="flex min-w-0 flex-col gap-3 sm:col-start-2 sm:row-start-2 sm:pt-3">
          <div className="flex min-w-0 flex-col gap-3 px-4 sm:px-0">
            <dl className="min-w-0">
              <dt className="text-sm text-muted">{copy.opens}</dt>
              <dd className="break-all">{destination}</dd>
            </dl>
            <div className="flex min-w-0 items-center gap-2">
              <dl className="min-w-0 flex-1">
                <dt className="text-sm text-muted">{copy.short}</dt>
                <dd className="break-all select-text">{copyState === "failed" ? code.link : <>
                  <span aria-hidden="true">{code.link.replace(/^https?:\/\//, "")}</span>
                  <span className="sr-only select-none">{code.link}</span>
                </>}</dd>
              </dl>
              <button type="button" data-testid="copy-short-link" aria-label={copyState === "copied" ? copy.copied : copy.copyLink} onClick={() => void copyLink()}
                className="flex min-h-[46px] min-w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-control border border-line px-2 text-sm font-medium">
                {copyState === "copied" ? copy.copied : <Icon name="copy" />}
              </button>
            </div>
            <span role="status" className={copyState === "failed" ? "text-sm text-alert" : "sr-only"}>
              {copyState === "failed" ? copy.copyFailed : copyState === "copied" ? copy.copied : ""}
            </span>
            {designing && editable ? (
              <DesignEditor
                codeId={code.id}
                qrText={code.qrText}
                style={code.style}
                t={styleMessages}
                onClose={() => setDesigning(false)}
              />
            ) : editing && editable ? (
              <form action={action} className="flex flex-col gap-3 border-t border-line pt-4" noValidate>
                {code.content ? (
                  <ContentFields content={code.content} m={generator} />
                ) : (
                  <>
                    <label htmlFor={`d-${code.id}`} className="text-sm font-medium">
                      {copy.newLink}
                    </label>
                    <input
                      id={`d-${code.id}`}
                      data-testid="code-destination"
                      name="destination"
                      type="url"
                      inputMode="url"
                      defaultValue={code.destination ?? ""}
                      aria-invalid={Boolean(state.error)}
                      className={inputClass}
                    />
                  </>
                )}
                <label htmlFor={`n-${code.id}`} className="text-sm font-medium">
                  {copy.name}
                </label>
                <input data-testid="code-name" id={`n-${code.id}`} name="name" maxLength={120} defaultValue={code.name ?? ""} className={inputClass} />
                <span
                  role="status"
                  data-testid="save-status"
                  data-state={state.error ? "error" : state.saved ? "saved" : "idle"}
                  className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>
                  {state.error ?? (state.saved ? copy.saved : copy.same)}
                </span>
                <div className="flex flex-wrap gap-3">
                  <button data-testid="save-code" type="submit" disabled={pending} className={`${buttonPrimary} gap-2`}>
                    <Icon name="save" />{pending ? copy.saving : copy.save}
                  </button>
                  <button type="button" data-testid="close-edit" onClick={() => setEditing(false)} className={quietLinkClass}>
                    <Icon name="close" />{copy.close}
                  </button>
                </div>
              </form>
            ) : editable ? (
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <button type="button" data-testid="edit-code" onClick={() => setEditing(true)} className={quietLinkClass}>
                  <Icon name="edit" />{code.content ? copy.editContent : copy.change}
                </button>
                <button type="button" data-testid="design-code" onClick={() => setDesigning(true)} className={quietLinkClass} aria-label={styleMessages.changeDesign}>
                  <Icon name="design" />{copy.design}
                </button>
              </div>
            ) : null}
          </div>
          <div className="min-w-0">
            <Link href={code.scans.href} className={`${rowClass} border-t border-line no-underline`} data-testid="code-scans">
              <Icon name="stats" /><span>{code.scans.linkText}</span>
              <span className="ms-auto text-end text-sm font-normal text-muted">{code.scans.label}</span>
              <Icon name="chevron-right" />
            </Link>
            <CompactRow icon="print" title={copy.pdfPrint} testId="print-sizes">
              <PrintBar matrix={matrix} style={code.style} filename={`qr-${code.slug}`} m={generator.download} compact />
            </CompactRow>
            {children}
            {editable && <button type="button" data-testid="archive-code"
              onClick={() => setArchived(code.id, code.status === "active")}
              className={`${rowClass} cursor-pointer border-t border-line rounded-b-card`}>
              <Icon name="archive" />{code.status === "active" ? copy.archive : copy.restore}
            </button>}
          </div>
        </div>
      </div>
    </article>
  );
}
