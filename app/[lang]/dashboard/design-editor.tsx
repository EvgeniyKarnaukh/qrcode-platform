"use client";

import { useActionState } from "react";
import type { QrStyle } from "@/modules/qr-render";
import type { CodeStyleMessages } from "@/messages/code-style";
import { buttonPrimary, buttonSecondary } from "@/app/_components/chrome-classes";
import { CodeStyleField } from "@/app/_components/style/code-style-field";
import { saveDesign, type DesignState } from "./actions";

/** Change the look of a paid code. Printed copies keep working: only the picture changes. */
export function DesignEditor({
  codeId,
  qrText,
  style,
  t,
  onClose,
}: {
  codeId: string;
  qrText: string;
  style: QrStyle;
  t: CodeStyleMessages;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<DesignState, FormData>(saveDesign.bind(null, codeId), {});
  return (
    <form action={action} className="flex flex-col gap-4 border-t border-line pt-4" noValidate>
      <CodeStyleField name="style" sampleText={qrText} t={t} initial={style} />
      <span role="status" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`}>
        {state.error ? t.designErrors[state.error] : state.saved ? t.designSaved : t.designNote}
      </span>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={buttonPrimary}>
          {pending ? t.saving : t.saveDesign}
        </button>
        <button type="button" onClick={onClose} className={buttonSecondary}>
          {t.close}
        </button>
      </div>
    </form>
  );
}
