# C-05-uk: Ukrainian

Status: in-review
PR: #PRNUM
Branch: codex/C-05-uk

Done by Claude at Yevhen's request (C-05 moved from codex to claude on 22 Dec).

## What I did

- Registered Ukrainian (`/uk`) and translated every namespace directly from English, with no
  machine-translation engine. Polite "ви" in lower case. Plural forms one/few/many/other, using the
  support added with Polish.
- Landing FAQ on text length also says that Cyrillic text takes about twice the space, because the
  English figure (2,300 characters) is only right for Latin letters.

## Acceptance criteria

- [x] `/uk` renders translated text on every page, English unchanged — 33 pages opened locally in a
  production build; `catalogs.test.ts`, `seo.test.ts`.
- [x] All keys and placeholders present, every loader returns its translation — `catalogs.test.ts`,
  `seo.test.ts`.
- [x] Switcher, footer, hreflang, sitemap, canonical — driven by `LOCALES`; unit and e2e tests include
  Ukrainian.
- [x] Prices exact, in local format (29 €) — script comparison of numbers, URLs and brand terms with
  English; only phone examples (+380) and the WhatsApp leading-zero FAQ differ, on purpose.
- [x] Phone width — no horizontal overflow at 360 px on the 33 pages.
- [x] Self-check of the promise, three exceptions, refund, withdrawal, and help steps against the
  Ukrainian button labels.
- [ ] Lighthouse mobile ≥ 0.95 — runs in CI, on English pages.

## Files changed

- `messages/*/uk.ts`, `messages/*/index.ts` — Ukrainian catalogs and loaders.
- `modules/i18n/` — register `uk`, hreflang test.
- `e2e/help.spec.ts`, `e2e/languages.spec.ts` — Ukrainian cases.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: Ukrainian e2e cases.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`,
  `faq.groups.payments.items[4]` (refund). The card asks for a fluent human reader for Ukrainian; none has read it yet.

## Needs from Yevhen

- Someone fluent in Ukrainian to read `/uk` before we advertise in it (not a blocker for merging).
