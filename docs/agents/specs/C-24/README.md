# C-24 and the cards after it: the new look of the public pages

The founder approved home, prices and help on 27 December 2026. This **replaces** `docs/design/compact-style.md` and the older text of card C-24 on these pages.

- `mockups/*.dc.html`: one file per screen; read them as text, as described in `docs/agents/specs/C-23/README.md`. `screens/*.png`: "Сейчас" is the old page.
- One file per card: `home.md` (C-24: header, menu, footer, cookies, generator, home), `pricing.md` (C-32), `help.md` (C-33). In this order.
- **What wins:** look, sizes and order: the mockup. Behaviour, states and tests: the file of the card, then this file. Words: the `*-texts.json` and the existing catalog keys named in the card, not the mockup.

## Rules for all three
1. Ground white. Tokens, buttons (`accountPrimary`, `accountQuiet`), field, h1 and sheet measures as in `docs/agents/specs/C-23/README.md`, sections 2 and 3. Use the same components (`Sheet`, `Icon`). Keep only what a page needs in client components.
2. **Text and link must never look alike.** What can be tapped has a chevron, a button shape or an underline. Plain text has none of them.
3. Rows: at least 54 px, hairline between, icon 21 px `evergreen`, word 500 17 px, second line `muted` 15 px, chevron 18 px `muted`. A row that opens in place has `chevron-down`, one that leads away `chevron-right`.
   Rows that open in place are native `<details>`; the shared chevron replaces the triangle and turns when open.
4. Titles, descriptions, canonical addresses, structured data and URLs for search engines do not change. **Every internal link and every text that a search engine finds today on these pages must still be in the HTML the server sends**, also when it is closed, except what the card removes by name.
5. Checkout, server actions, consent logic, conversion events, prices and limits do not change.
6. Lighthouse mobile stays at 0.95 or higher on the five pages in CI, no layout shift, the compressed size of `/` grows by at most 5 KB (numbers in the report).
7. No sideways scroll at 320 px in any language; WCAG 2.2 AA; axe passes with every sheet, menu and row open; everything works with the keyboard.
8. Pictures of every state at 360 and 1280 px are attached by the e2e spec of the card (`new-look-home`, `new-look-pricing`, `new-look-help`), in the manner of `new-look-many-codes.spec.ts`. Every old e2e check stays; only steps change, or what a card orders by name.
9. Nothing here touches redirects, workers or a code's status. ADR 0003 stays as it is.
