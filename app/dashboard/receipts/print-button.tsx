"use client";

import { buttonSecondary } from "../../_components/site-chrome";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={`${buttonSecondary} cursor-pointer print:hidden`}>
      {label}
    </button>
  );
}
