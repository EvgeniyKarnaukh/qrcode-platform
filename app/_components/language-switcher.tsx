"use client";

// The server supplies the locale roots and labels. Do not import i18n or load
// catalogs here: only the browser knows the current query string and fragment.
type LanguageOption = { lang: string; label: string; href: string };

export function LanguageSwitcher({ locale, label, options }: {
  locale: string;
  label: string;
  options: readonly LanguageOption[];
}) {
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

  return (
    <select
      aria-label={label}
      data-testid="language-switcher"
      value={locale}
      onChange={(event) => changeLanguage(event.target.value)}
      className="h-12 w-28 shrink-0 cursor-pointer rounded-control border border-line-strong bg-surface pr-0 pl-1.5 text-sm text-ink"
    >
      {options.map((option) => (
        <option key={option.lang} value={option.lang} lang={option.lang}>{option.label}</option>
      ))}
    </select>
  );
}
