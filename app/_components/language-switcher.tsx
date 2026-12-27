"use client";

import { useEffect, useRef } from "react";

// The server supplies the locale roots and labels. Do not import i18n or load
// catalogs here: only the browser knows the current query string and fragment.
type LanguageOption = { lang: string; label: string; href: string };

const boxed = "h-12 w-28 shrink-0 rounded-control border border-line-strong bg-surface pr-0 pl-1.5 text-sm text-ink";
/** Covers its whole menu row, which must be `relative` and draw the word, the icon and the chevron itself. */
const wholeRow = "absolute inset-0 size-full appearance-none bg-transparent pr-11 pl-[45%] text-right text-[15px] text-muted [text-align-last:right]";

export function LanguageSwitcher({ locale, label, options, row = false, surface }: {
  /** One row of a menu: a tap anywhere on the row opens the list. */
  row?: boolean;
  surface?: "public";
  locale: string;
  label: string;
  options: readonly LanguageOption[];
}) {
  const select = useRef<HTMLSelectElement>(null);

  function changeLanguage(value: string) {
    const current = options.find((option) => option.lang === locale);
    const target = options.find((option) => option.lang === value);
    if (!current || !target || current === target) return;

    const url = new URL(window.location.href);
    const path = current.href === "/" ? url.pathname
      : url.pathname === current.href ? "/"
      : url.pathname.startsWith(`${current.href}/`) ? url.pathname.slice(current.href.length)
      : url.pathname;
    url.pathname = target.href === "/" ? path
      : path === "/" ? target.href : `${target.href}${path}`;
    window.location.assign(url.toString());
  }

  // On a slow phone the list can be used before this code runs. That choice sent no
  // event, so it is picked up here. autoComplete="off" below keeps the browser from
  // restoring an old choice on Back, which would look the same.
  useEffect(() => {
    if (select.current && select.current.value !== locale) changeLanguage(select.current.value);
    // Only once, when the page becomes interactive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <select
      ref={select}
      autoComplete="off"
      aria-label={label}
      data-testid="language-switcher"
      value={locale}
      onChange={(event) => changeLanguage(event.target.value)}
      className={`cursor-pointer ${surface === "public" ? "absolute inset-0 size-full cursor-pointer opacity-0 focus-visible:opacity-0" : row ? wholeRow : boxed}`}
    >
      {options.map((option) => (
        <option key={option.lang} value={option.lang} lang={option.lang}>{option.label}</option>
      ))}
    </select>
  );
}
