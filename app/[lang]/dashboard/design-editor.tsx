"use client";

import { useActionState, useEffect, useState } from "react";
import { splitLocale } from "@/modules/i18n";
import type { QrStyle } from "@/modules/qr-render";
import { KIT_NAME_MAX, kitWithStyle } from "@/modules/brand-kits";
import type { CodeStyleMessages } from "@/messages/code-style";
import { accountPrimary, accountQuiet, accountField, buttonPrimary, buttonSecondary, inputClass, quietLinkClass } from "@/app/_components/chrome-classes";
import { KitDesigner } from "./brand-kits/kit-designer";
import type { BrandKitMessages } from "@/messages/brand-kits";
import type { DashboardMessages } from "@/messages/dashboard";
import { Icon } from "@/app/_components/icon";
import { CodeStyleField } from "@/app/_components/style/code-style-field";
import {
  applyKit, loadBrandKitOptions, saveKitFromDesign, saveDesign,
  type ApplyKitState, type DesignState, type KitActionState, type KitOptions,
} from "./actions";

/** Change the look of a paid code. Printed copies keep working: only the picture changes. */
export function DesignEditor({
  codeId, qrText, style, t, onClose, dashboard, codeHref, kitMessages,
}: {
  codeId: string; qrText: string; style: QrStyle; t: CodeStyleMessages; onClose?: () => void; dashboard?: DashboardMessages; codeHref?: string; kitMessages?: BrandKitMessages;
}) {
  const [state, action, pending] = useActionState<DesignState, FormData>(saveDesign.bind(null, codeId), {});
  const [created, createAction, creating] = useActionState<KitActionState, FormData>(saveKitFromDesign.bind(null, codeId), {});
  const [applied, applyAction, applying] = useActionState<ApplyKitState, FormData>(applyKit.bind(null, codeId), {});
  const [options, setOptions] = useState<KitOptions | null>(null);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    let current = true;
    loadBrandKitOptions(codeId, splitLocale(window.location.pathname).locale)
      .then(result => { if (current) { setOptions(result); setLoadError(false); } })
      .catch(() => { if (current) setLoadError(true); });
    return () => { current = false; };
  }, [codeId, created]);

  // Saving the design returns to the detail screen; applying a kit keeps the designer open.
  useEffect(() => {
    // saveDesign already sent the fresh page along, so only the address changes.
    if (!state.saved || !codeHref) return;
    window.history.replaceState(null, "", codeHref + (codeHref.includes("?") ? "&" : "?") + "designSaved=1");
    window.scrollTo(0, 0);
  }, [state.saved, codeHref]);

  const view = options?.view;
  // The list shows the kit just applied, else the one this code already wears, else the first.
  // React resets the form after each apply, so the choice must be the select's default: the key renews it.
  const chosenKit = applied.kitId ?? (view && kitWithStyle(view.kits, style)?.id);
  const kitText = options?.t ?? kitMessages;
  const busy = pending || creating || applying;
  const room = view && view.kits.length < view.limit;
  if (dashboard && codeHref) {
    const feedback = state.error ? t.designErrors[state.error] : loadError ? t.designErrors["not-saved"] : options?.error ? options.t.errors[options.error] : "";
    if (!kitText) return <p role="status" className={feedback ? "text-alert" : "text-muted"}>{feedback || t.saving}</p>;
    const controls = <>
      {view?.included ? <>
        <div className="flex flex-col gap-2 border-b border-line pb-4">
          <h2 className="font-medium">{dashboard.useKit}</h2>
          <a data-testid="brand-kits-manage" href={options!.link} className="text-sm font-medium underline">{kitText.manage}</a>
          {view.kits.length ? <div className="flex flex-wrap gap-2">
            <label className="min-w-0 flex-[1_1_180px]"><span className="sr-only">{kitText.select}</span><select key={chosenKit ?? ""} defaultValue={chosenKit} data-testid="brand-kit-select" name="kitId" className={accountField} form="apply-code-kit" required>{view.kits.map(kit => <option key={kit.id} value={kit.id}>{kit.name}</option>)}</select></label>
            <button type="submit" form="apply-code-kit" data-testid="brand-kit-apply" disabled={busy} className={accountQuiet}>{applying ? kitText.saving : kitText.apply}</button>
          </div> : <p className="text-muted">{kitText.empty}</p>}
          {(applied.error || applied.saved) && <p role="status" data-testid="brand-kit-applied" className={applied.error ? "text-alert" : "text-muted"}>{applied.error ? kitText.errors[applied.error] : kitText.applied}</p>}
        </div>
        <div className="flex flex-col gap-2 border-b border-line pb-4">
          <h2 className="font-medium">{dashboard.saveAsKit}</h2>
          {room ? <div className="flex flex-wrap gap-2">
            <label className="min-w-0 flex-[1_1_180px]"><span className="sr-only">{kitText.name}</span><input data-testid="brand-kit-save-name" name="kitName" placeholder={kitText.name} maxLength={KIT_NAME_MAX} className={accountField} /></label>
            <button formAction={createAction} type="submit" data-testid="brand-kit-save" disabled={busy} className={accountQuiet}>{creating ? kitText.saving : kitText.save}</button>
          </div> : <p className="text-muted">{kitText.full}</p>}
          {(created.error || created.saved) && <p role="status" className={created.error ? "text-alert" : "text-muted"}>{created.error ? kitText.errors[created.error] : kitText.saved}</p>}
        </div>
      </> : view && <p data-testid="brand-kits-note" className="text-muted">{kitText.upgrade} <a href={options!.pricing} className="underline">{kitText.plans}</a></p>}
      {feedback && <p role="alert" className="text-alert">{feedback}</p>}
      <p className="text-muted">{t.designNote}</p>
      <button type="submit" data-testid="save-design" disabled={busy} className={`${accountPrimary} min-h-14`}>{pending ? t.saving : t.saveDesign}</button>
    </>;
    return <><form id="apply-code-kit" action={applyAction} /><form action={action} noValidate>
      <KitDesigner key={applied.revision ?? 0} t={kitText} design={t} qrText={qrText} initial={applied.style ?? style}>{controls}</KitDesigner>
    </form></>;
  }
  return (
    <div className="flex flex-col gap-4 border-t border-line pt-4">
      {loadError ? <p role="status" className="text-alert text-sm">{t.designErrors["not-saved"]}</p> : null}
      {options?.error ? <p role="status" className="text-alert text-sm">{options.t.errors[options.error]}</p> : null}
      {options && view && !view.included ?
        <p data-testid="brand-kits-note" className="text-sm text-muted">{options.t.upgrade} <a href={options.pricing} className="underline">{options.t.plans}</a></p> : null}
      {options && view?.included && kitText ? <div className="flex flex-col gap-3">
        <a data-testid="brand-kits-manage" href={options.link} className="self-start font-medium underline">{kitText.manage}</a>
        {view.kits.length ? <form action={applyAction} className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium">{kitText.select}
            <select key={chosenKit ?? ""} defaultValue={chosenKit} data-testid="brand-kit-select" name="kitId" className={inputClass} required>
              {view.kits.map(kit => <option key={kit.id} value={kit.id}>{kit.name}</option>)}
            </select>
          </label>
          <button data-testid="brand-kit-apply" type="submit" disabled={busy} className={buttonSecondary}>{applying ? kitText.saving : kitText.apply}</button>
        </form> : <p className="text-sm text-muted">{kitText.empty}</p>}
        {applied.error || applied.saved ? <p role="status" data-testid="brand-kit-applied" className={applied.error ? "text-sm text-alert" : "text-sm text-muted"}>{applied.error ? kitText.errors[applied.error] : kitText.applied}</p> : null}
      </div> : null}
      <form action={action} className="flex flex-col gap-4" noValidate>
        <CodeStyleField key={applied.revision ?? 0} name="style" sampleText={qrText} t={t} initial={applied.style ?? style} />
        {view?.included && kitText ? <div className="flex flex-col gap-3">
          {room ? <div className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium">{kitText.name}
              <input data-testid="brand-kit-save-name" name="kitName" maxLength={KIT_NAME_MAX} className={inputClass} />
            </label>
            <button type="submit" formAction={createAction} data-testid="brand-kit-save" disabled={busy} className={buttonSecondary}>{creating ? kitText.saving : kitText.save}</button>
          </div> : <p className="text-sm text-muted">{kitText.full}</p>}
          {created.error || created.saved ? <p role="status" className={created.error ? "text-sm text-alert" : "text-sm text-muted"}>{created.error ? kitText.errors[created.error] : kitText.saved}</p> : null}
        </div> : null}
        <span role="status" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>
          {state.error ? t.designErrors[state.error] : state.saved ? t.designSaved : t.designNote}
        </span>
        <div className="flex flex-wrap gap-3">
          <button type="submit" data-testid="save-design" disabled={busy} className={`${buttonPrimary} gap-2`}><Icon name="save" />{pending ? t.saving : t.saveDesign}</button>
          <button type="button" onClick={onClose} className={quietLinkClass}><Icon name="close" />{t.close}</button>
        </div>
      </form>
    </div>
  );
}
