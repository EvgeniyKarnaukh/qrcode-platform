"use client";

import { useFormStatus } from "react-dom";
import { accountPrimary } from "@/app/_components/chrome-classes";

export function AcceptButton({ testId, children }: { testId: string; children: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" data-testid={testId} disabled={pending} className={`${accountPrimary} min-h-14 w-full`}>{children}</button>;
}
