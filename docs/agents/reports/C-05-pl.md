# C-05-pl: Polish

Status: in-review
PR: #PRNUM
Branch: codex/C-05-pl

Done by Claude at Yevhen's request (C-05 moved from codex to claude on 22 Dec).

## What I did

- Registered Polish (`/pl`) and translated every namespace directly from English, with no
  machine-translation engine. Second person singular, with no gendered forms ("po zakupie", never
  "kupiłeś/kupiłaś").
- Polish needs four plural forms (1 kod, 2 kody, 5 kodów, 1,5 kodu). `mergeFallback` now keeps plural
  forms that English does not have, and `catalogs.test.ts` requires every form a language needs for
  whole numbers. Other objects must still match English key for key. Ukrainian will use the same.

## Acceptance criteria

- [x] `/pl` renders translated text on every page, English unchanged — 33 pages opened locally in a
  production build; `catalogs.test.ts`, `seo.test.ts`.
- [x] All keys and placeholders present, every loader returns its translation — `catalogs.test.ts`,
  `seo.test.ts`.
- [x] Switcher, footer, hreflang, sitemap, canonical — driven by `LOCALES`; unit and e2e tests include
  Polish.
- [x] Prices exact, in local format (29 €) — script comparison of numbers, URLs and brand terms with
  English; only phone examples (+48) and the WhatsApp leading-zero FAQ differ, on purpose.
- [x] Phone width — no horizontal overflow at 360 px on the 33 pages.
- [x] Self-check of the promise, three exceptions, refund, withdrawal, and help steps against the
  Polish button labels.
- [ ] Lighthouse mobile ≥ 0.95 — runs in CI, on English pages.

## Files changed

- `messages/*/pl.ts`, `messages/*/index.ts` — Polish catalogs and loaders.
- `modules/i18n/` — register `pl`, extra plural forms, hreflang test.
- `e2e/help.spec.ts`, `e2e/languages.spec.ts` — Polish cases.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: extra plural forms survive loading and pick the right word; Polish e2e cases.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`,
  `faq.groups.payments.items[4]` (refund). No native speaker has read the Polish.

## Needs from Yevhen

- none
