"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { saveCode, setArchived, type EditState } from "./actions";
import { CodePicture } from "@/app/_components/code-picture";
import type { QrStyle } from "@/modules/qr-render";
import type en from "@/messages/site/en";
import type { Messages } from "@/modules/i18n";
import type { CodeStyleMessages } from "@/messages/code-style";
import { DesignEditor } from "./design-editor";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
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
  scans: { label: string; href: string; linkText: string };
}

type DashboardCopy = Messages<typeof en>["dashboardUi"];

/** Fields of a non-link code, edited with the free generator's form. */
function ContentFields({ content, m }: { content: NonNullable<CardCode["content"]>; m: GeneratorMessages }) {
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
  const [editing, setEditing] = useState(false);
  const [designing, setDesigning] = useState(false);
  const [state, action, pending] = useActionState<EditState, FormData>(saveCode.bind(null, code.id), {});
  const working = code.status === "active" || code.status === "archived";
  const editable = canEdit && working;

  return (
    <article
      data-testid="code-card"
      data-slug={code.slug}
      data-code-id={code.id}
      data-status={code.status}
      className="grid grid-cols-1 gap-6 rounded-card border border-line bg-surface p-4 sm:p-6 sm:grid-cols-[180px_1fr]">
      <CodePicture text={code.qrText} filename={`qr-${code.slug}`} size={180} style={code.style} alt={pictureAlt} downloadLabel={generator.download.png} />
      <div data-testid={`code-details-${code.id}`} className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{code.name ?? code.slug}</h2>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              working ? "bg-evergreen-soft text-evergreen-deep" : "bg-alert-soft text-alert"
            }`}
          >
            {statusText[code.status] ?? code.status}
          </span>
        </div>
        <dl className="grid grid-cols-1 gap-1 text-[15px]">
          <dt className="text-sm text-muted">{copy.opens}</dt>
          <dd className="break-all">{code.content ? `${generator.kinds[code.content.kind]}: ${code.content.summary}` : code.destination}</dd>
          <dt className="mt-2 text-sm text-muted">{copy.short}</dt>
          <dd className="font-mono break-all">{code.link}</dd>
          <dt className="sr-only">{code.scans.linkText}</dt>
          <dd className="mt-2 flex flex-wrap items-baseline gap-x-3 text-muted">
            <span>{code.scans.label}</span>
            <Link href={code.scans.href} className="font-medium text-ink underline underline-offset-4">
              {code.scans.linkText}
            </Link>
          </dd>
        </dl>
        {children}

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
              <button data-testid="save-code" type="submit" disabled={pending} className={buttonPrimary}>
                {pending ? copy.saving : copy.save}
              </button>
              <button type="button" data-testid="close-edit" onClick={() => setEditing(false)} className={buttonSecondary}>
                {copy.close}
              </button>
            </div>
          </form>
        ) : editable ? (
          <div className="mt-auto flex flex-wrap gap-3">
            <button type="button" data-testid="edit-code" onClick={() => setEditing(true)} className={buttonSecondary}>
              {code.content ? copy.changeContent : copy.change}
            </button>
            <button type="button" data-testid="design-code" onClick={() => setDesigning(true)} className={buttonSecondary}>
              {styleMessages.changeDesign}
            </button>
            <button
              type="button"
              data-testid="archive-code"
              onClick={() => setArchived(code.id, code.status === "active")}
              className="min-h-12 cursor-pointer px-3 font-medium text-ink-soft underline underline-offset-4"
            >
              {code.status === "active" ? copy.archive : copy.restore}
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
