# C-05-tr: Turkish

Status: in-review
PR: #60
Branch: codex/C-05-tr

Done by Claude at Yevhen's request (C-05 moved from codex to claude on 22 Dec).

## What I did

- Registered Turkish (`/tr`) and translated every namespace directly from English, with no
  machine-translation engine. Formal "siz". No suffix is attached to a placeholder, because Turkish
  suffixes change with the word before them ({email}, {price} and names stand on their own).
- Percent signs come before the number (%31), as is usual in Turkish.

## Acceptance criteria

- [x] `/tr` renders translated text on every page, English unchanged — 33 pages opened locally in a
  production build; `catalogs.test.ts`, `seo.test.ts`.
- [x] All keys and placeholders present, every loader returns its translation — `catalogs.test.ts`,
  `seo.test.ts`.
- [x] Switcher, footer, hreflang, sitemap, canonical — driven by `LOCALES`; unit and e2e tests include
  Turkish.
- [x] Prices exact, in local format (€29) — script comparison of numbers, URLs and brand terms with
  English; only phone examples (+90) and the WhatsApp leading-zero FAQ differ, on purpose.
- [x] Phone width — no horizontal overflow at 360 px on the 33 pages.
- [x] Self-check of the promise, three exceptions, refund, withdrawal, and help steps against the
  Turkish button labels.
- [ ] Lighthouse mobile ≥ 0.95 — runs in CI, on English pages.

## Files changed

- `messages/*/tr.ts`, `messages/*/index.ts` — Turkish catalogs and loaders.
- `modules/i18n/` — register `tr`, hreflang test.
- `e2e/help.spec.ts`, `e2e/languages.spec.ts` — Turkish cases.
- `messages/pricing/*.ts` (all ten languages) — the pricing list said "Never expires, never paused",
  which is not true. It now names the three exceptions: abuse, a refund, a payment dispute. This was
  the last open item of the C-13 card; it is here because Turkish needed the same fix.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: Turkish e2e cases.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`,
  `faq.groups.payments.items[4]` (refund). No native speaker has read the Turkish.

## Needs from Yevhen

- none
