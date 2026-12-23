"use client";

import { useQueryParam } from "../_lib/use-query";

/** Shown when Stripe sends the visitor back without a payment (?canceled=1). */
export function CanceledNotice({ label }: { label: string }) {
  return useQueryParam("canceled") === "1" ? (
    <p role="status" data-testid="canceled-notice" className="rounded-control bg-alert-soft p-4 text-ink">{label}</p>
  ) : null;
}
