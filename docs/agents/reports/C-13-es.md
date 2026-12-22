# C-13-es: rewrite the Spanish catalogs

Status: in-review
PR: #57
Branch: codex/C-13-es

Part 3 of 3 of C-13 (German is #55, French is #56). Done by Claude, from the English source, with
no machine-translation engine.

## What I did

- Rewrote 23 catalogs: admin, analytics, brand-kits, code-style, codex, consent, dashboard,
  dashboard-team, data-export, emails, emails-safety, generator, help, landing, login, packs, pricing,
  receipts, report, safety, seo, site, support (whole files), and corrected faq, site-chrome and
  support-email. `api`, `hosted` and `workspaces` were already good.
- One form of address (usted); six catalogs mixed "tú" and "usted". One word per term from the
  glossary: código permanente, paquete (not "pack"), crédito, política de reembolso, derecho de
  desistimiento, disputa del pago, cancelar. Reports of harmful codes are "denuncias" everywhere.
- Help steps now quote the Spanish buttons exactly as they appear.
- European Spanish: phone examples with +34, no-break space before € and %.

## Acceptance criteria

- [x] Native-quality wording, one formal address: full rewrite; no "tú" or old terms left (search).
- [x] Keys and placeholders equal to English: `catalogs.test.ts`, `seo.test.ts`.
- [x] Numbers, prices and links equal to English: script comparison; only the Spanish phone examples
  differ, on purpose.
- [x] The promise, the three exceptions, refund and withdrawal wording checked against English.
- [x] No clipped text at 360 px: 33 pages of a local production build.

## Files changed

- `messages/*/es.ts`: see above. No code changes.
- `e2e/help.spec.ts`: the expected Spanish help title follows the new wording ("gratis").

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: none; existing catalog and SEO tests cover the texts.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`, the refund
  answer in `faq`. No native speaker has read the Spanish.

## Needs from Yevhen

- A Spanish native speaker to read `/es` before ads run in Spanish.
