"use client";
import { Icon } from "@/app/_components/icon";

import { quietLinkClass } from "@/app/_components/chrome-classes";

export function PrintButton({ label }: { label: string }) {
  return (
    <button data-testid="receipt-print" type="button" onClick={() => window.print()} className={`${quietLinkClass} cursor-pointer print:hidden`}>
      <Icon name="print" />{label}
    </button>
  );
}
