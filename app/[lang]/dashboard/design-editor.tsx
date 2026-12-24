"use client";

import { useActionState, useEffect, useState } from "react";
import { splitLocale } from "@/modules/i18n";
import type { QrStyle } from "@/modules/qr-render";
import { KIT_NAME_MAX } from "@/modules/brand-kits";
import type { CodeStyleMessages } from "@/messages/code-style";
import { buttonPrimary, buttonSecondary, inputClass, quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { CodeStyleField } from "@/app/_components/style/code-style-field";
import {
  applyKit, loadBrandKitOptions, saveKitFromDesign, saveDesign,
  type ApplyKitState, type DesignState, type KitActionState, type KitOptions,
} from "./actions";

/** Change the look of a paid code. Printed copies keep working: only the picture changes. */
export function DesignEditor({
  codeId, qrText, style, t, onClose,
}: {
  codeId: string; qrText: string; style: QrStyle; t: CodeStyleMessages; onClose: () => void;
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

  const view = options?.view;
  const kitText = options?.t;
  const busy = pending || creating || applying;
  const room = view && view.kits.length < view.limit;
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
            <select data-testid="brand-kit-select" name="kitId" className={inputClass} required>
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
