# C-13-de: rewrite the German catalogs

Status: in-review
PR: #55
Branch: codex/C-13-de

Part 1 of 3 of C-13 (French and Spanish follow as separate PRs). Done by Claude, from the English
source, with no machine-translation engine.

## What I did

- Rewrote 19 catalogs: admin, analytics, code-style, codex, dashboard, data-export, emails,
  emails-safety, generator, help, landing, login, packs, pricing, receipts, report, safety, seo,
  support (whole files), and corrected site, site-chrome, consent, faq line by line.
  `api`, `hosted`, `workspaces` and `support-email` were already good and are unchanged.
- One form of address (Sie); `dashboard` and `seo` used "du". One word per term from the glossary:
  dauerhafter Code (not "permanenter"), Guthaben (not "Credits"/"Kredit"), Rückerstattungsrichtlinie,
  AGB, Zahlungsanfechtung. Wi-Fi is "WLAN" in German; the glossary is updated.
- Help steps now quote the German buttons exactly as they appear.
- `brand-kits` and the C-09 strings merged from main now use "Sie" and the same term (Markenstil) as the pricing page.
- Price on the home page and landing pages was the fixed text "€29" in every language. It now comes
  from the price catalog in the page's own format: 29 € in German, € 29 in Dutch, €29 in English
  (`app/_lib/price.ts`; `site.permanentPrice` removed).

## Acceptance criteria

- [x] Native-quality wording, one formal address — full rewrite; no "du" or old terms left (search).
- [x] Keys and placeholders equal to English — `catalogs.test.ts`, `seo.test.ts`.
- [x] Numbers, prices and links equal to English — script comparison; only the German phone examples
  differ, on purpose.
- [x] The promise, the three exceptions, refund and withdrawal wording checked against English.
- [x] No clipped text at 360 px — 33 pages of a local production build; two headings were shortened.

## Files changed

- `messages/*/de.ts` — see above.
- `app/_lib/price.ts` (new), `app/_lib/site.ts`, `app/_lib/seo.ts`, `app/[lang]/page.tsx`,
  `app/_components/free-generator.tsx`, `app/_components/landing/landing-page.tsx` — localized price.
- `docs/i18n/glossary.md` — Wi-Fi is translated in German.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: none; existing catalog and SEO tests cover the texts.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`, the refund
  answer in `faq`. No native speaker has read the German.

## Needs from Yevhen

- A German native speaker to read `/de` before ads run in German (agreed earlier).
