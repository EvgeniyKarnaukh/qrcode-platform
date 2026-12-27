import Link from "next/link";
import { CookieSettingsButton } from "./consent/settings-button";
import type { ReactNode } from "react";
import chromeMessages from "@/messages/site-chrome";
import codexMessages from "@/messages/codex";
import cancelMessages from "@/messages/cancel";
import consentMessages from "@/messages/consent";
import reportMessages from "@/messages/report";
import faqCatalog from "@/messages/faq";
import apiMessages from "@/messages/api";
import { format, href, LOCALES, LOCALE_NAMES } from "@/modules/i18n";
import { getLocale, getMessages } from "@/modules/i18n/server";
import { LanguageSwitcher } from "./language-switcher";
import { site } from "../_lib/site";
import { textLinkClass } from "./chrome-classes";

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

export { navLinkClass, textLinkClass } from "./chrome-classes";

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
        className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 sm:px-6 py-3 sm:gap-y-3 sm:py-4"
      >
        <Link href={href(locale, "/")} prefetch={false} className="flex items-center gap-2.5 text-ink no-underline">
          <LogoMark />
          <span className="font-display text-lg font-semibold">{site.brandName}</span>
        </Link>
        {children ? <div className="order-last -mx-2 flex basis-[calc(100%+1rem)] flex-wrap items-center lg:order-none lg:mx-0 lg:basis-auto xl:gap-2">{children}</div> : null}
        <LanguageSwitcher locale={locale} label={t.language} options={languageOptions} />
      </nav>
      {legal && locale !== "en" ? <p className="mx-auto max-w-[1200px] px-4 sm:px-6 pb-3 text-sm text-muted">{t.legalNotice}</p> : null}
    </header>
  );
}

const footerLink = `inline-block py-1.5 leading-6 first-letter:uppercase ${textLinkClass}`;

/** On phones a wide group takes the whole row and its links flow side by side. */
function FooterGroup({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "col-span-2 sm:col-span-1" : ""}`}>
      <h2 className="font-display text-base font-semibold text-ink">{title}</h2>
      <ul className={wide ? "flex flex-wrap gap-x-6 sm:flex-col" : "flex flex-col"}>{children}</ul>
    </div>
  );
}

export async function SiteFooter({ tagline, languages = false }: { tagline?: string; languages?: boolean }) {
  const [locale, t, report, consent, faq, api, codex, cancel] = await Promise.all([
    getLocale(),
    getMessages(chromeMessages),
    getMessages(reportMessages),
    getMessages(consentMessages),
    getMessages(faqCatalog),
    getMessages(apiMessages),
    getMessages(codexMessages),
    getMessages(cancelMessages),
  ]);
  const { legal } = site;
  const link = (path: string, label: string, testId?: string) => (
    <li>
      <Link data-testid={testId} href={href(locale, path)} prefetch={false} className={footerLink}>
        {label}
      </Link>
    </li>
  );
  return (
    <footer className="mt-auto border-t border-line bg-surface text-[15px]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-9 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_2fr] lg:gap-12">
          <div className="flex flex-col gap-3">
            <span className="flex items-center gap-2.5 text-ink">
              <LogoMark />
              <span className="font-display text-lg font-semibold">{site.brandName}</span>
            </span>
            <p className="max-w-[340px] text-muted">{tagline ?? t.footer.tagline}</p>
          </div>
          <nav aria-label={t.about} className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6">
            <FooterGroup title={t.footer.product}>
              {link("/", codex.page.navGenerator)}
              {link("/pricing", codex.page.navPricing)}
              {link("/gs1-digital-link-generator", "GS1 Digital Link")}
              {link("/developers", api.dashboard.docsLink, "footer-api")}
            </FooterGroup>
            <FooterGroup title={t.footer.help}>
              {link("/help", faq.helpLink, "footer-help")}
              {link("/faq", faq.faqLink, "footer-faq")}
              {link("/support#write", t.footer.contact, "footer-contact")}
              {link("/report", report.footerLink)}
            </FooterGroup>
            <FooterGroup wide title={t.footer.rules}>
              {link("/codex", t.footer.codex)}
              {link("/terms", t.footer.terms)}
              {link("/refund-policy", t.footer.refund)}
              {link("/cancel", cancel.cancelHere, "footer-cancel")}
              {link("/privacy", t.footer.privacy)}
              <li><CookieSettingsButton label={consent.footer} className={footerLink} /></li>
            </FooterGroup>
          </nav>
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-5 text-sm text-muted">
          <p>{format(t.legal, { brand: site.brandName, company: legal.name, cro: legal.croNumber, vat: legal.vatNumber, office: legal.registeredOffice })}</p>
          <p>
            © {site.copyrightYear} {legal.name}. {t.footer.trademark}{" "}
            <a href="/licenses.txt" data-testid="footer-licences" className={textLinkClass}>{t.footer.licences}</a>
          </p>
          {languages && <div className="pt-2"><LanguageSwitcher locale={locale} label={t.language} options={languageOptions} /></div>}
        </div>
      </div>
    </footer>
  );
}

export { buttonPrimary, buttonSecondary, inputClass } from "./chrome-classes";
