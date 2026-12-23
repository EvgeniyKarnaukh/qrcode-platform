"use client";

export function CookieSettingsButton({ label, className = "" }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      data-testid="cookie-settings"
      className={`cursor-pointer text-left ${className}`}
      onClick={() => document.dispatchEvent(new Event("ltqr-cookie-settings"))}
    >
      {label}
    </button>
  );
}
