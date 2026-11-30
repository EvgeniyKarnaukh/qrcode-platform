"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveCode, setArchived, type EditState } from "./actions";
import { CodePicture } from "@/app/_components/code-picture";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/site-chrome";

export interface CardCode {
  id: string;
  slug: string;
  name: string | null;
  destination: string | null;
  status: string;
  link: string;
  /** What the QR picture encodes; may differ from `link` only in letter case. */
  qrText: string;
  createdAt: string;
  /** Scan count line and link to the stats page, texts ready from the server (analytics). */
  scans: { label: string; href: string; linkText: string };
}

const STATUS_TEXT: Record<string, string> = {
  active: "Working",
  archived: "Archived, still working",
  blocked: "Paused for review",
  refunded: "Stopped after refund",
  disputed: "Paused: payment disputed",
};

export function CodeCard({ code }: { code: CardCode }) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState<EditState, FormData>(saveCode.bind(null, code.id), {});
  const editable = code.status === "active" || code.status === "archived";
  const working = editable;

  return (
    <article className="grid grid-cols-1 gap-6 rounded-card border border-line bg-surface p-6 sm:grid-cols-[180px_1fr]">
      <CodePicture text={code.qrText} filename={`qr-${code.slug}`} size={180} />
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{code.name ?? code.slug}</h2>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              working ? "bg-evergreen-soft text-evergreen-deep" : "bg-alert-soft text-alert"
            }`}
          >
            {STATUS_TEXT[code.status] ?? code.status}
          </span>
        </div>
        <dl className="grid grid-cols-1 gap-1 text-[15px]">
          <dt className="text-sm text-muted">Opens</dt>
          <dd className="break-all">{code.destination}</dd>
          <dt className="mt-2 text-sm text-muted">Short link</dt>
          <dd className="font-mono break-all">{code.link}</dd>
          <dt className="sr-only">{code.scans.linkText}</dt>
          <dd className="mt-2 flex flex-wrap items-baseline gap-x-3 text-muted">
            <span>{code.scans.label}</span>
            <Link href={code.scans.href} className="font-medium text-ink underline underline-offset-4">
              {code.scans.linkText}
            </Link>
          </dd>
        </dl>

        {editing && editable ? (
          <form action={action} className="flex flex-col gap-3 border-t border-line pt-4" noValidate>
            <label htmlFor={`d-${code.id}`} className="text-sm font-medium">
              New link
            </label>
            <input
              id={`d-${code.id}`}
              name="destination"
              type="url"
              inputMode="url"
              defaultValue={code.destination ?? ""}
              aria-invalid={Boolean(state.error)}
              className={inputClass}
            />
            <label htmlFor={`n-${code.id}`} className="text-sm font-medium">
              Name
            </label>
            <input id={`n-${code.id}`} name="name" maxLength={120} defaultValue={code.name ?? ""} className={inputClass} />
            <span role="status" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>
              {state.error ?? (state.saved ? "Saved. Scans use the new link within a minute." : "The printed code stays the same.")}
            </span>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={pending} className={buttonPrimary}>
                {pending ? "Saving…" : "Save"}
              </button>
              <button type="button" onClick={() => setEditing(false)} className={buttonSecondary}>
                Close
              </button>
            </div>
          </form>
        ) : editable ? (
          <div className="mt-auto flex flex-wrap gap-3">
            <button type="button" onClick={() => setEditing(true)} className={buttonSecondary}>
              Change link
            </button>
            <button
              type="button"
              onClick={() => setArchived(code.id, code.status === "active")}
              className="min-h-12 cursor-pointer px-3 font-medium text-ink-soft underline underline-offset-4"
            >
              {code.status === "active" ? "Archive" : "Move back to active"}
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
