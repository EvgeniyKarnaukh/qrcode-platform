import Link from "next/link";
import consentMessages from "@/messages/consent";
import { CookieSettingsButton } from "./consent/settings-button";
import type { ReactNode } from "react";
// Footer is shared with client components, so it cannot read the page language yet: English for now.
import chrome from "@/messages/site-chrome/en";
import reportMessages from "@/messages/report";
import { site } from "../_lib/site";

export function LogoMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="flex-none">
      <rect width="32" height="32" rx="6" fill="#141B2B" />
      <path
        fill="#FFFFFF"
        d="M6 6h8v8H6zm2 2v4h4V8zM18 6h8v8h-8zm2 2v4h4V8zM6 18h8v8H6zm2 2v4h4v-4zM18 18h3v3h-3zm5 0h3v3h-3zm-5 5h3v3h-3zm5 0h3v3h-3z"
      />
    </svg>
  );
}

export const navLinkClass = "px-3 py-2.5 font-medium text-ink no-underline hover:text-evergreen";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-line">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4"
      >
        <Link href="/" className="flex items-center gap-2.5 text-ink no-underline">
          <LogoMark />
          <span className="font-display text-lg font-semibold">{site.brandName}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      </nav>
    </header>
  );
}

export const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/privacy", label: "Privacy" },
] as const;

export function SiteFooter({ tagline = "Paid codes keep working even if you stop paying us." }: { tagline?: string }) {
  const { legal } = site;
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-8 text-sm text-muted">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-3">
          <span>{tagline}</span>
          <nav aria-label="About us" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/codex" className="text-muted underline-offset-4 hover:text-ink">
              {chrome.footer.codex}
            </Link>
            <Link href="/support" className="text-muted underline-offset-4 hover:text-ink">
              {chrome.footer.support}
            </Link>
            {LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-muted underline-offset-4 hover:text-ink">
                {link.label}
              </Link>
            ))}
            <CookieSettingsButton label={consentMessages.en.footer} />
            <a href={`mailto:${site.supportEmail}`} className="text-muted underline-offset-4 hover:text-ink">
              Contact
            </a>
            <Link href="/report" className="text-muted underline-offset-4 hover:text-ink">
              {reportMessages.en.footerLink}
            </Link>
          </nav>
        </div>
        <p>
          {site.brandName} is operated by {legal.name}, registered in Ireland, company number {legal.croNumber}, VAT{" "}
          {legal.vatNumber}. Registered office: {legal.registeredOffice}.
        </p>
      </div>
    </footer>
  );
}

export const buttonPrimary =
  "inline-flex min-h-13 cursor-pointer items-center justify-center rounded-control bg-evergreen px-6 font-semibold text-white no-underline hover:bg-evergreen-deep disabled:cursor-not-allowed disabled:opacity-50";
export const buttonSecondary =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-control border border-line-strong bg-surface px-5 font-medium text-ink no-underline hover:border-ink disabled:cursor-not-allowed disabled:opacity-50";
export const inputClass =
  "min-h-14 w-full rounded-control border border-line-strong bg-surface px-4 text-[17px] text-ink placeholder:text-muted aria-[invalid=true]:border-2 aria-[invalid=true]:border-alert";
