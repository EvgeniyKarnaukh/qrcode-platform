# C-32 · Prices: exact specification

Mockups: `Prices`, `PricesPay`, `PricesPartner`, `PricesDesktop`. Pictures: `16-prices`, `19-public-computer`. Rules: `README.md`. Texts: `pricing-texts.json`. Header, footer and cookies come from C-24.
The page stays prerendered, with `SeoJsonLd`, `CanceledNotice` (under the h1) and all prices from `modules/billing`. Never write a price into the code or a catalog.

## 1. Codes
1. Centred h1 `hero.title` (42 px, 64 px), under it `hero.vat`. `hero.lead` goes away.
2. Three choices, max width 560 px, native radio buttons in a `fieldset` with the hidden legend `chooseCount`: 76 px high, radius 16, gap 10 px, border 2 px; chosen: border `evergreen`, ground `#f2faf8`. Left the round mark, then `codeCount` (600 18 px) with the second line (`singleAudience`, `pack10Note`, `pack50Note`), right the price (display 600, 28 px).
   **1 code is chosen at first.** "Best for small business" is no longer shown.
3. One main button, 56 px, full width: `buySinglePrice` → `/create`; `buyPackPrice` → the link of that pack, as today. It is a link, and it changes with the choice. A pack without a link shows `comingSoon` in its place.
   Without JavaScript all three addresses must be reachable: put the links for the packs in a `<noscript>` or in the HTML in another honest way.
4. The four sentences `packs.included` with `check`, all visible, never behind a tap.

## 2. Plans, ground `quiet`, anchor `#subs`
1. h2 `subs.title`, the new `subs.lead`, the switch Monthly / Yearly (44 px, white, radius 14; chosen `ink`). Yearly first, as today.
2. Business and Agency as white cards, radius 20, padding 20 px (28 px), side by side from 768 px. Name, audience, price (display 600, 44 px) with `perYear` or `perMonth`, under it the existing `orPerMonth` or `orPerYear` in `muted` (not in the mockup, but it is honest and stays).
   Three points with `check`: the included codes; for Business the own domain, for Agency the client workspaces; the number of people. The others in a `<details>` with `showMore` and the true number; open: `showLess`. The list still comes from `planFeatures`: give its rows a key and choose by key. **If own domains are switched off, the point says so as today** and then stands among the others, with "create codes in bulk" among the three.
   `choose` as the main button, 56 px.
3. It opens a sheet: name (h2), price with period and `hero.vat`; `renewsYearly` or `renewsMonthly`; then today's `SubscriptionForm` with the same fields, names, messages and links: the unticked consent box in a `quiet` block, "Subscribe" as the main button, `accept`. Then Close.
   The consent must never be ticked for the person. Changing the period needs closing the sheet. A server error stays in the sheet; so does the sheet while the action runs.
4. Partner: one white row, `briefcase`, name, second line the audience, right `fromMonthly` (below 640 px as a third line). It opens a sheet: the four features with `check`, `waitlist.lead`, the waitlist form as it is (hidden field, errors, "You are on the list"), and `talkToUs` as a text link to `/support#write`. The anchor `#waitlist` opens this sheet.
5. `creditsNote` in `muted` 15 px under it.

## 3. Questions
The four existing ones as rows, max width 760 px. The green promise block goes away: `packs.included` and the footer say and link the same.

## data-testid
Keep `billing-period-…`, `subscription-price-…`, `subscription-consent-…`, `subscription-error-…`, `subscribe-…`, `partner-contact`, `partner-waitlist-email`. New: `pack-choice-1`, `-10`, `-50`, `pack-buy`, `choose-business`, `choose-agency`, `plan-sheet`, `partner-open`, `partner-sheet`.

## Files
May touch: `app/[lang]/pricing/page.tsx`, `plan-chooser.tsx`, `plans.ts` (keys), `messages/pricing`, e2e and its helpers. Not: `actions.ts`, `/pricing/done`, `modules/billing`, `/packs`, `/create`.

## Tests
- Many specs buy a plan here: one helper that opens the sheet, every check kept (also: no consent, no checkout, in the browser and on the server). `links.spec.ts` must find all prices, the savings and both periods in the HTML unchanged. Where a marker was `subscribe-business`, it is now `choose-business`.
- New `e2e/new-look-pricing.spec.ts`, desktop and 360 px: each of the three choices leads to the right address, also with the keyboard; the price in the sheet follows the period and is the amount the fake Stripe gets; closing and opening again shows an unticked box; the waitlist works in its sheet, with an error too; Back from checkout shows the canceled notice.
