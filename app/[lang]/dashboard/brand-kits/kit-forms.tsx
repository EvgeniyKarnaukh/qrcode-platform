"use client";
import { useActionState } from "react";
import { ConfirmAction } from "../confirm-action";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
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
  return <form data-testid="brand-kit-create-form" action={action} className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5">
    <h2 className="text-xl font-semibold">{t.create}</h2>
    <label className="flex flex-col gap-2 font-medium">{t.name}<input data-testid="brand-kit-name" name="kitName" required maxLength={KIT_NAME_MAX} className={inputClass} /></label>
    <CodeStyleField name="style" sampleText={sample} t={design} />
    <Status state={state} t={t} success={t.saved} />
    <button data-testid="brand-kit-create" disabled={pending} className={`${buttonPrimary} self-start`}>{pending ? t.saving : t.create}</button>
  </form>;
}

export function KitRow({ kit, t, editable }: { kit: BrandKit; t: BrandKitMessages; editable: boolean }) {
  const [renameState, renameAction, renaming] = useActionState(renameKit.bind(null, kit.id), {});
  const [deleteState, deleteAction, deleting] = useActionState(deleteKit.bind(null, kit.id), {});
  return <li data-testid="brand-kit-row" className="flex min-w-0 flex-col gap-3 rounded-card border border-line bg-surface p-5">
    <h2 data-testid="brand-kit-title" className="break-words font-semibold">{kit.name}</h2>
    <StyledPicture matrix={createMatrix(sample, styleEcc(kit.style, "Q"))} style={kit.style} label={kit.name} maxWidth={120} />
    {editable ? <>
      <form action={renameAction} className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">{t.name}<input data-testid="brand-kit-rename-name" name="kitName" required defaultValue={kit.name} maxLength={KIT_NAME_MAX} className={inputClass} /></label>
        <button data-testid="brand-kit-rename" disabled={renaming || deleting} className={buttonSecondary}>{t.rename}</button>
      </form>
      <Status state={renameState} t={t} success={t.renamed} />
      <form action={deleteAction}><ConfirmAction testId="brand-kit-delete" label={t.delete} question={t.deleteQuestion} yes={t.deleteYes} keep={t.keep} busy={renaming || deleting} /></form>
      <Status state={deleteState} t={t} success={t.deleted} />
    </> : null}
  </li>;
}
