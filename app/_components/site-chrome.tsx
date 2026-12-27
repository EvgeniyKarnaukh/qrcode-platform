import Link from "next/link";
import { CookieSettingsButton } from "./consent/settings-button";
import type { ReactNode } from "react";
import siteMessages from "@/messages/site";
import { Icon, type IconName } from "./icon";
import { singlePrice } from "../_lib/price";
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

export function LogoMark({ className = "size-8 sm:size-10" }: { className?: string } = {}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`flex-none ${className}`}>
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

export async function SiteHeader({ legal = false, currentPath }: { legal?: boolean; currentPath?: string } = {}) {
  const [locale, t, copy] = await Promise.all([getLocale(), getMessages(chromeMessages), getMessages(siteMessages)]);
  const row = (path: string, label: string, icon: IconName, testId: string, value?: string) => (
    <a href={href(locale, path)} data-testid={testId} aria-current={currentPath === path ? "page" : undefined}
      className="public-menu-row">
      <Icon name={icon} className="public-menu-icon" />
      <span className="public-menu-label">{label}</span>
      {value && <span className="public-menu-value">{value}</span>}
      <Icon name="chevron-right" className="public-menu-chevron" />
    </a>
  );
  return (
    <header className="bg-white">
      <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between gap-2 px-5 md:h-[72px] md:px-8 lg:px-[60px]">
        <Link href={href(locale, "/")} prefetch={false} className="flex min-w-0 items-center gap-2.5 text-ink no-underline" aria-current={currentPath === "/" ? "page" : undefined}>
          <LogoMark className="size-[34px]" />
          <span className="font-display text-lg font-semibold leading-tight">{site.brandName}</span>
        </Link>
        <button type="button" className="flex size-11 shrink-0 cursor-pointer items-center justify-center md:hidden" data-testid="public-menu-toggle"
          popoverTarget="public-header-menu" aria-label={t.menu}><Icon name="menu" className="size-6" /></button>
        <nav id="public-header-menu" popover="auto" aria-label={t.main} data-testid="public-menu" className="public-menu">
          <div className="public-menu-title md:hidden">
            <h2 className="font-display text-[25px] font-semibold">{t.menu}</h2>
            <button type="button" aria-label={t.close} data-testid="public-menu-close" popoverTarget="public-header-menu" popoverTargetAction="hide"
              className="flex size-11 items-center justify-center rounded-full bg-white"><Icon name="close" /></button>
          </div>
          <div className="public-menu-group md:contents">
            {row("/dashboard", copy.home.codes, "user", "public-menu-codes", copy.doneUi.signIn)}
          </div>
          <div className="public-menu-group md:contents">
            {row("/pricing", copy.home.pricing, "tag", "public-menu-pricing", format(t.fromPrice, { price: singlePrice(locale) }))}
            {row("/help", t.footer.help, "help", "public-menu-help")}
            {row("/codex", t.rules10, "shield", "public-menu-rules")}
            <div className="public-language relative flex min-h-[54px] items-center gap-3 px-4 md:min-h-11 md:gap-1.5 md:px-0">
              <Icon name="language" className="public-menu-icon md:hidden" />
              <Icon name="globe" className="hidden text-muted md:block" />
              <span className="font-medium md:sr-only">{t.language}</span>
              <span aria-hidden="true" className="ml-auto text-[15px] text-muted md:ml-0 md:text-ink">{LOCALE_NAMES[locale]}</span>
              <Icon name="chevron-down" className="size-[18px] text-muted" />
              <LanguageSwitcher locale={locale} label={t.language} options={languageOptions} surface="public" />
            </div>
          </div>
        </nav>
      </div>
      {legal && locale !== "en" ? <p className="mx-auto max-w-[1200px] px-5 pb-3 text-sm text-muted">{t.legalNotice}</p> : null}
    </header>
  );
}

const footerLink = `inline-flex min-h-11 items-center py-1 first-letter:uppercase sm:min-h-9 ${textLinkClass}`;

/** On phones a wide group takes the whole row and its links flow side by side. */
function FooterGroup({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "col-span-2 sm:col-span-1" : ""}`}>
      <h2 className="font-display text-base font-semibold text-ink">{title}</h2>
      <ul className={wide ? "flex flex-wrap gap-x-6 sm:flex-col" : "flex flex-col"}>{children}</ul>
    </div>
  );
}

export async function SiteFooter({ languages = false }: { languages?: boolean } = {}) {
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
    <footer className="mt-auto bg-quiet text-[15px]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:px-[60px]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_2fr] lg:gap-12">
          <div className="hidden flex-col gap-3 lg:flex">
            <span className="flex items-center gap-2.5 text-ink">
              <LogoMark className="size-[34px]" />
              <span className="font-display text-lg font-semibold">{site.brandName}</span>
            </span>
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
