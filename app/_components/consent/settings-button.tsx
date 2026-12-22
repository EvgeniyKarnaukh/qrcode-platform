"use client";

export function CookieSettingsButton({ label }: { label: string }) {
  return <button type="button" data-testid="cookie-settings"
    className="min-h-6 cursor-pointer text-muted underline underline-offset-4 hover:text-ink"
    onClick={() => document.dispatchEvent(new Event("ltqr-cookie-settings"))}>
    {label}
  </button>;
}
