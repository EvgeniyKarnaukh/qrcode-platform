# C-05-nl: Dutch

Status: in-review
PR: #PRNUM
Branch: codex/C-05-nl

Done by Claude at Yevhen's request (C-05 moved from codex to claude on 22 Dec).

## What I did

- Registered Dutch (`/nl`) and translated every namespace directly from English, with no
  machine-translation engine. Informal "je", which is normal for Dutch web shops.
- Glossary: a pack credit is "credit" in Dutch, not "tegoed" (a credit is a countable thing here).

## Acceptance criteria

- [x] `/nl` renders translated text on every page, English unchanged — 33 pages opened locally in a
  production build; `catalogs.test.ts`, `seo.test.ts`.
- [x] All keys and placeholders present, every loader returns its translation — `catalogs.test.ts`,
  `seo.test.ts`.
- [x] Switcher, footer, hreflang, sitemap, canonical — driven by `LOCALES`; unit and e2e tests include
  Dutch.
- [x] Prices exact, in local format (€ 29) — script comparison of numbers, URLs and brand terms with
  English; only phone examples (+31) and the WhatsApp leading-zero FAQ differ, on purpose.
- [x] Phone width — no horizontal overflow at 360 px on the 33 pages; one long heading was shortened
  after that run.
- [x] Self-check of the promise, three exceptions, refund, withdrawal, and help steps against the
  Dutch button labels.
- [ ] Lighthouse mobile ≥ 0.95 — runs in CI, on English pages.

## Files changed

- `messages/*/nl.ts`, `messages/*/index.ts` — Dutch catalogs and loaders.
- `modules/i18n/` — register `nl`, hreflang test.
- `docs/i18n/glossary.md` — Dutch word for credit.
- `e2e/help.spec.ts`, `e2e/languages.spec.ts` — Dutch cases.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: Dutch e2e cases.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`,
  `faq.groups.payments.items[4]` (refund). No native speaker has read the Dutch.

## Needs from Yevhen

- none
