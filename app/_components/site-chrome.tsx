import Link from "next/link";
import { CookieSettingsButton } from "./consent/settings-button";
import type { ReactNode } from "react";
import chromeMessages from "@/messages/site-chrome";
import consentMessages from "@/messages/consent";
import reportMessages from "@/messages/report";
import faqCatalog from "@/messages/faq";
import apiMessages from "@/messages/api";
import { format, href, LOCALES, LOCALE_NAMES } from "@/modules/i18n";
import { getLocale, getMessages } from "@/modules/i18n/server";
import { LanguageSwitcher } from "./language-switcher";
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

export { navLinkClass } from "./chrome-classes";

const languageOptions = LOCALES.map((lang) => ({
  lang,
  label: LOCALE_NAMES[lang],
  href: href(lang, "/"),
}));

export async function SiteHeader({ children, legal = false }: { children?: ReactNode; legal?: boolean }) {
  const [locale, t] = await Promise.all([getLocale(), getMessages(chromeMessages)]);
  return (
    <header className="border-b border-line">
      <nav
        aria-label={t.main}
        className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-2 gap-y-1 px-6 py-3 sm:gap-y-3 sm:py-4"
      >
        <Link href={href(locale, "/")} prefetch={false} className="flex items-center gap-2.5 text-ink no-underline">
          <LogoMark />
          <span className="font-display text-lg font-semibold">{site.brandName}</span>
        </Link>
        {children ? <div className="order-last -mx-2 flex flex-wrap items-center sm:order-none sm:mx-0 sm:gap-2">{children}</div> : null}
        <LanguageSwitcher locale={locale} label={t.language} options={languageOptions} />
      </nav>
      {legal && locale !== "en" ? <p className="mx-auto max-w-[1200px] px-6 pb-3 text-sm text-muted">{t.legalNotice}</p> : null}
    </header>
  );
}

export async function SiteFooter({ tagline }: { tagline?: string }) {
  const [locale, t, report, consent, faq, api] = await Promise.all([getLocale(), getMessages(chromeMessages), getMessages(reportMessages), getMessages(consentMessages), getMessages(faqCatalog), getMessages(apiMessages)]);
  const { legal } = site;
  const links = [
    { path: "/terms", label: t.footer.terms },
    { path: "/refund-policy", label: t.footer.refund },
    { path: "/privacy", label: t.footer.privacy },
  ];
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-8 text-sm text-muted">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-3">
          <span>{tagline ?? t.footer.tagline}</span>
          <nav aria-label={t.about} className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={href(locale, "/codex")} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{t.footer.codex}</Link>
            <Link href={href(locale, "/support")} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{t.footer.support}</Link>
            <Link data-testid="footer-faq" href={href(locale, "/faq")} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{faq.faqLink}</Link>
            <Link data-testid="footer-help" href={href(locale, "/help")} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{faq.helpLink}</Link>
            <Link data-testid="footer-api" href={href(locale, "/developers")} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{api.dashboard.docsLink}</Link>
            {links.map((link) => (
              <Link key={link.path} href={href(locale, link.path)} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{link.label}</Link>
            ))}
            <CookieSettingsButton label={consent.footer} />
            <Link data-testid="footer-contact" href={href(locale, "/support#write")} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{t.footer.contact}</Link>
            <Link href={href(locale, "/report")} prefetch={false} className="text-muted underline-offset-4 hover:text-ink">{report.footerLink}</Link>
          </nav>
        </div>
        <p>{format(t.legal, { brand: site.brandName, company: legal.name, cro: legal.croNumber, vat: legal.vatNumber, office: legal.registeredOffice })}</p>
      </div>
    </footer>
  );
}

export { buttonPrimary, buttonSecondary, inputClass } from "./chrome-classes";
