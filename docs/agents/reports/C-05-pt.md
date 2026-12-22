# C-05-pt: Portuguese

Status: in-review
PR: #PRNUM
Branch: codex/C-05-pt

Done by Claude at Yevhen's request (C-05 moved from codex to claude on 22 Dec).

## What I did

- Registered Portuguese (`/pt`) and translated every namespace directly from English, with no
  machine-translation engine. It is **European Portuguese** (telemóvel, ficheiro, subscrição),
  polite third person without "você", because the shop sells in euros from Ireland to EU customers.
- `Intl` treats plain `pt` as Brazilian and prints "€ 29". `intlLocale()` in `modules/i18n` maps it
  to `pt-PT`, so prices, numbers, dates, plurals and country names follow the text. The URL and
  hreflang stay `pt`.

## Acceptance criteria

- [x] `/pt` renders translated text on every page, English unchanged — 33 pages opened locally in a
  production build; `catalogs.test.ts`, `seo.test.ts`.
- [x] All keys and placeholders present, every loader returns its translation — `catalogs.test.ts`,
  `seo.test.ts`.
- [x] Switcher, footer, hreflang, sitemap, canonical — driven by `LOCALES`; unit and e2e tests include
  Portuguese.
- [x] Prices exact, in local format (29 €) — script comparison of numbers, URLs and brand terms with
  English; only phone examples (+351) and the WhatsApp leading-zero FAQ differ, on purpose.
- [x] Phone width — no horizontal overflow at 360 px on the 33 pages.
- [x] Self-check of the promise, three exceptions, refund, withdrawal, and help steps against the
  Portuguese button labels.
- [ ] Lighthouse mobile ≥ 0.95 — runs in CI, on English pages.

## Files changed

- `messages/*/pt.ts`, `messages/*/index.ts` — Portuguese catalogs and loaders.
- `modules/i18n/` — register `pt`, `intlLocale()`, tests.
- `app/[lang]/dashboard/scans/[id]/page.tsx` — country names use `intlLocale()` (one line).
- `e2e/help.spec.ts`, `e2e/languages.spec.ts` — Portuguese cases.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: Portuguese price format.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`,
  `faq.groups.payments.items[4]` (refund). No native speaker has read the Portuguese.
- If Brazil becomes a target market, it needs its own `pt-BR` catalog.

## Needs from Yevhen

- none
