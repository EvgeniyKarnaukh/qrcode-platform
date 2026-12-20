"use client";

import { href, isLocale, LOCALES, LOCALE_NAMES, splitLocale, type Locale } from "@/modules/i18n";

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  function changeLanguage(value: string) {
    if (!isLocale(value)) return;
    const url = new URL(window.location.href);
    url.pathname = href(value, splitLocale(url.pathname).path);
    window.location.assign(url.toString());
  }
  return <label className="inline-flex items-center gap-2 text-sm text-muted">
    <span>{label}</span>
    <select data-testid="language-switcher" value={locale} onChange={(event) => changeLanguage(event.target.value)}
      className="min-h-12 cursor-pointer rounded-control border border-line-strong bg-surface px-3 text-ink">
      {LOCALES.map((lang) => <option key={lang} value={lang} lang={lang}>{LOCALE_NAMES[lang]}</option>)}
    </select>
  </label>;
}
