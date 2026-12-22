# C-13-fr: rewrite the French catalogs

Status: in-review
PR: #56
Branch: codex/C-13-fr

Part 2 of 3 of C-13 (German is #55, Spanish follows). Done by Claude, from the English source, with
no machine-translation engine.

## What I did

- Rewrote 20 catalogs: admin, analytics, brand-kits, code-style, codex, dashboard-team, data-export, emails,
  emails-safety, generator, help, landing, login, packs, pricing, receipts, report, safety, seo,
  support (whole files), and corrected site and faq line by line. `api`, `dashboard`, `site-chrome`
  and `workspaces` only got French spacing; `consent`, `hosted`, `support-email` are unchanged.
- One form of address (vous). One word per term from the glossary: code permanent, pack (not "lot"),
  crédit, offre, résilier, politique de remboursement, droit de rétractation, contestation du paiement.
- Help steps now quote the French buttons exactly as they appear.
- French typography: no-break space before ? ! : ; » € % and after «, so a mark never starts a line.
- The first QR style is called "Simple": "Classique" was clipped on a 360 px phone.

## Acceptance criteria

- [x] Native-quality wording, one formal address: full rewrite; no "tu" or old terms left (search).
- [x] Keys and placeholders equal to English: `catalogs.test.ts`, `seo.test.ts`.
- [x] Numbers, prices and links equal to English: script comparison; only the French phone examples
  differ, on purpose.
- [x] The promise, the three exceptions, refund and withdrawal wording checked against English.
- [x] No clipped text at 360 px: 33 pages of a local production build.

## Files changed

- `messages/*/fr.ts`: see above. No code changes.

## Tests and checks

- pnpm check: pass
- pnpm build: pass
- New tests: none; existing catalog and SEO tests cover the texts.

## Questions for Claude

- Sample first: `site.formUi.consent`, `packs.packs.consent`, `pricing.checkout.consent`, the refund
  answer in `faq`. No native speaker has read the French.

## Needs from Yevhen

- A French native speaker to read `/fr` before ads run in French.
