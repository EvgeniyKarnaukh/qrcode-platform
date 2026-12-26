"use client";
import { accountPrimary } from "@/app/_components/chrome-classes";
export function PrintButton({ label }: { label: string }) {
  return <button type="button" data-testid="receipt-save" onClick={() => window.print()} className={`${accountPrimary} min-h-14 sm:self-start print:hidden`}>{label}</button>;
}
