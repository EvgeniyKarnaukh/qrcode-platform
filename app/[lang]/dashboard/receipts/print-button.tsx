"use client";

import { buttonSecondary } from "@/app/_components/chrome-classes";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={`${buttonSecondary} cursor-pointer print:hidden`}>
      {label}
    </button>
  );
}
