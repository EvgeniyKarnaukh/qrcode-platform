"use client";
import { Icon } from "@/app/_components/icon";
import { summaryClass } from "../compact-row";
import { useActionState } from "react";
import { buttonPrimary, buttonSecondary, inputClass, quietLinkClass } from "@/app/_components/chrome-classes";
import { CodeStyleField } from "@/app/_components/style/code-style-field";
import { StyledPicture } from "@/app/_components/style/styled-code";
import { createMatrix, styleEcc } from "@/modules/qr-render";
import { KIT_NAME_MAX, type BrandKit } from "@/modules/brand-kits";
import type { CodeStyleMessages } from "@/messages/code-style";
import type { BrandKitMessages } from "@/messages/brand-kits";
import { createKit, renameKit, deleteKit, type KitActionState } from "../actions";

const sample = "HTTPS://LTQR.NET/ABC1234";

function Status({ state, t, success }: { state: KitActionState; t: BrandKitMessages; success: string }) {
  return <p role="status" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>{state.error ? t.errors[state.error] : state.saved ? success : ""}</p>;
}
export function CreateKitForm({ t, design }: { t: BrandKitMessages; design: CodeStyleMessages }) {
  const [state, action, pending] = useActionState(createKit, {});
  return <form data-testid="brand-kit-create-form" action={action} className="flex flex-col gap-3.5 rounded-card border border-line bg-surface p-4">
    <h2 className="text-xl font-semibold">{t.create}</h2>
    <label className="flex flex-col gap-2 font-medium">{t.name}<input data-testid="brand-kit-name" name="kitName" required maxLength={KIT_NAME_MAX} className={inputClass} /></label>
    <CodeStyleField name="style" sampleText={sample} t={design} />
    <Status state={state} t={t} success={t.saved} />
    <button data-testid="brand-kit-create" disabled={pending} className={`${buttonPrimary} self-start gap-2`}><Icon name="plus" />{pending ? t.saving : t.create}</button>
  </form>;
}

export function KitRow({ kit, t, editable }: { kit: BrandKit; t: BrandKitMessages; editable: boolean }) {
  const [renameState, renameAction, renaming] = useActionState(renameKit.bind(null, kit.id), {});
  const [deleteState, deleteAction, deleting] = useActionState(deleteKit.bind(null, kit.id), {});
  return <li data-testid="brand-kit-row" className="min-w-0">
    <details className="group/row">
      <summary data-testid="brand-kit-toggle" className={summaryClass}>
        <Icon name="design" />
        <span data-testid="brand-kit-title" className="min-w-0 flex-1 break-words">{kit.name}</span>
        <span aria-hidden="true" className="flex shrink-0 gap-1">
          {[kit.style.foreground, kit.style.background].map((color, i) => <span key={i} className="size-5 rounded-full border border-line-strong" style={{ backgroundColor: color }} />)}
        </span>
        <Icon name="chevron-down" className="text-muted group-open/row:rotate-180" />
      </summary>
      <div className="flex min-w-0 flex-col gap-3 px-4 pb-4">
        <StyledPicture matrix={createMatrix(sample, styleEcc(kit.style, "Q"))} style={kit.style} label={kit.name} maxWidth={120} />
        {editable && <>
          <form action={renameAction} className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1 text-sm">{t.name}<input data-testid="brand-kit-rename-name" name="kitName" required defaultValue={kit.name} maxLength={KIT_NAME_MAX} className={inputClass} /></label>
            <button data-testid="brand-kit-rename" disabled={renaming || deleting} className={`${buttonSecondary} gap-2`}><Icon name="save" />{t.rename}</button>
          </form>
          <form action={deleteAction}><button data-testid="brand-kit-delete" disabled={renaming || deleting} className={quietLinkClass}><Icon name="close" />{t.delete}</button></form>
        </>}
      </div>
    </details>
    {(renameState.error || renameState.saved) && <div className="px-4 pb-2"><Status state={renameState} t={t} success={t.renamed} /></div>}
    {(deleteState.error || deleteState.saved) && <div className="px-4 pb-2"><Status state={deleteState} t={t} success={t.deleted} /></div>}
  </li>;
}
