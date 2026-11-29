"use client";

import { useActionState } from "react";
import type { PackSku } from "@/modules/billing";
import { buyPack, type PackState } from "./actions";
import { buttonPrimary } from "../_components/site-chrome";

export function PackButton({ sku, label }: { sku: PackSku; label: string }) {
  const [state, action, pending] = useActionState<PackState, FormData>(buyPack, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="sku" value={sku} />
      <button type="submit" disabled={pending} className={buttonPrimary}>
        {pending ? "Opening secure payment…" : label}
      </button>
      {state.error ? (
        <p role="alert" className="text-sm text-alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
