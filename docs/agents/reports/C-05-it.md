# C-05-it: Italian

Status: in-review
PR: #PRNUM
Branch: codex/C-05-it

Done by Claude at Yevhen's request (C-05 moved from codex to claude on 22 Dec).

## What I did

- Registered Italian (`/it`) and translated all 26 namespaces directly from English, with no
  machine-translation engine. Informal "tu" throughout, as is usual for Italian web products.
- Added `docs/i18n/glossary.md`: key terms in the 9 languages, form of address per language, and the
  wording that must not drift (promise, three exceptions, withdrawal, refund). Later C-05 PRs reuse it.
- Fixed a bug found on the way: the cookie banner and the "Cookie settings" footer link were shown
  in **English on every translated page** (de, fr, es too). `messages/consent/index.ts` unwrapped the
  default export, so `defineMessages` found no translation and fell back to English. All its loaders
  now have the standard form, and a new test checks every catalog loader.

## Acceptance criteria

- [x] `/it` renders translated text on every page, English unchanged — 33 pages opened locally in a
  production build; `catalogs.test.ts`, `seo.test.ts`.
- [x] All keys and placeholders present — `catalogs.test.ts`.
- [x] Switcher, footer, hreflang, sitemap, canonical — driven by `LOCALES`; covered by `seo.test.ts`,
  `i18n.test.ts` and the e2e language tests, which now include Italian.
- [x] Prices exact, in local format (29 €) in the catalogs — script comparison of every number, URL
  and brand term between English and Italian. The only differences are intended: phone examples use
  +39, and the WhatsApp FAQ no longer mentions dropping a leading zero, which is not an Italian rule
  for mobile numbers.
- [x] Phone width — no horizontal overflow at 360 px on the 33 pages. The style preset is "Morbido"
  because "Arrotondato" was cut off in its button.
- [x] Self-check of the promise, three exceptions, refund, withdrawal, and help steps against the
  Italian button labels — read through line by line.
- [ ] Lighthouse mobile ≥ 0.95 — runs in CI, on English pages.

## Files changed

- `messages/*/it.ts`, `messages/*/index.ts` — Italian catalogs and loaders.
- `modules/i18n/domain/locales.ts`, `modules/i18n/domain/i18n.test.ts` — register `it`.
- `modules/seo.test.ts` — loader test (this file already resolves the `@/` alias).
- `e2e/help.spec.ts`, `e2e/languages.spec.ts` — Italian cases.
- `docs/i18n/glossary.md`, this report.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: every catalog loader returns its own translation, not the English fallback.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`,
  `faq.groups.payments.items[4]` (refund). No native speaker has read the Italian.
- `packs` and `site` home: the single-code price comes from `site.permanentPrice`, fixed as "€29", so
  the home and landing pages show €29 and not 29 € in de, fr, es and it. Not changed here (outside
  the card); worth adding to C-13.
- `pricing.packs.included[3]` says "Never expires, never paused" in English, while a code can be
  paused for abuse review. Translated as is; the English source may need softening.

## Needs from Yevhen

- none
