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
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 flex-none sm:size-10">
      <g fill="#35C2B2">
        <ellipse cx="5" cy="13" rx="4.6" ry="2.9" transform="rotate(40 5 13)" />
        <ellipse cx="27" cy="13" rx="4.6" ry="2.9" transform="rotate(-40 27 13)" />
        <ellipse cx="5.5" cy="28" rx="4.6" ry="2.9" transform="rotate(-40 5.5 28)" />
        <ellipse cx="26.5" cy="28" rx="4.6" ry="2.9" transform="rotate(40 26.5 28)" />
        <rect x="11" y="1" width="10" height="11" rx="5" />
      </g>
      <path fill="#0B2A3B" d="M12.8 3.6h2V6h-2zm4.4 0h2V6h-2z" />
      <rect x="5" y="8.5" width="22" height="22" rx="5" fill="#0B2A3B" />
      <path
        fill="#FFFFFF"
        d="M8 11.5h7v7H8zM9.5 13v4h4v-4zM17 11.5h7v7h-7zm1.5 1.5v4h4v-4zM8 20.5h7v7H8zM9.5 22v4h4v-4zM17.6 21h2.6v2.6h-2.6zm4 0h2.6v2.6h-2.6zm-4 4h2.6v2.6h-2.6zm4 0h2.6v2.6h-2.6z"
      />
      <path fill="#FF7A59" d="M10.5 14h2v2h-2zm9 0h2v2h-2zm-9 9h2v2h-2z" />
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
        {children ? <div className="order-last -mx-2 flex basis-[calc(100%+1rem)] flex-wrap items-center lg:order-none lg:mx-0 lg:basis-auto xl:gap-2">{children}</div> : null}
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
