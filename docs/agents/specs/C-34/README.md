# C-34, C-35, C-36: the new look of all other public pages

The founder approved these mockups on 27 December 2026. They replace `docs/design/compact-style.md` on these pages.

- `mockups/*.dc.html`: one file per screen; read them as text, as described in `docs/agents/specs/C-23/README.md`. `screens/*.png`: "Сейчас" is the old page.
- One file per card, in this order: `buy.md` (C-34: sign in, create, packs), `landing.md` (C-35: the 17 pages for search engines), `rest.md` (C-36: support, report, questions, 10 rules, API, legal pages, not found).
- **All rules of `docs/agents/specs/C-24/README.md` hold here too**, also "What wins". Header, menu, footer, cookies, generator, rows, sheets and the "Write to us" row exist after C-24, C-32 and C-33: use them, do not build them again.
- `/cancel`, `/create/done`, `/packs/done`, `/pricing/done`, invites and transfers have the new look already. They are not in these cards.
- Rows that open in place are native `<details>`; what is inside stays in the HTML the server sends.
- The e2e specs of the cards are `new-look-buy`, `new-look-landing`, `new-look-rest`: desktop and 360 px, with pictures of every state, as in the specs before them.
- Words nothing uses any more go away in all ten languages.
- New icons for `app/_components/icon.tsx`, 24 × 24, stroke 2: `warning` `M12 4l9 16H3zM12 10v4M12 17h.01`; `book` `M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11`.
