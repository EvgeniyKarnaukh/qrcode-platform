"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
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

const subscribe = () => () => {};
export function LegalLanguageNotice({ locale, text }: { locale: Locale; text: string }) {
  const pathname = usePathname();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const path = splitLocale(pathname).path;
  if (!hydrated || locale === "en" || !["/terms", "/privacy", "/refund-policy"].includes(path)) return null;
  return <p className="mx-auto max-w-[1200px] px-6 pb-3 text-sm text-muted">{text}</p>;
}
