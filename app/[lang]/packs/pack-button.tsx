"use client";

import { useActionState } from "react";
import type { PackSku } from "@/modules/billing";
import type { PacksMessages } from "@/messages/packs";
import { buyPack, type PackState } from "./actions";
import { buttonPrimary } from "@/app/_components/site-chrome";

export function PackButton({
  sku,
  label,
  t,
}: {
  sku: PackSku;
  label: string;
  t: Pick<PacksMessages["packs"], "opening" | "errors">;
}) {
  const [state, action, pending] = useActionState<PackState, FormData>(buyPack, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="sku" value={sku} />
      <button type="submit" disabled={pending} className={buttonPrimary}>
        {pending ? t.opening : label}
      </button>
      {state.error ? (
        <p role="alert" className="text-sm text-alert">
          {t.errors[state.error]}
        </p>
      ) : null}
    </form>
  );
}
