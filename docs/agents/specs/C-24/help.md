# C-33 · Help: exact specification

Mockups: `Help`, `HelpSearch`, `HelpArticle`, `HelpDesktop`. Pictures: `17-help`, `19-public-computer`. Rules: `README.md`. Texts: `help-texts.json`. Header, footer and cookies come from C-24.

## 1. `/help`
1. h1 `ask` (40 px, 56 px; centred from 768 px). `lead` and the chips go away; `title` stays for the search engines and other pages.
2. Search field, 60 px, radius 16, icon inside, `type="search"`, `aria-label` = `search`, placeholder `searchExample`. It filters **in the browser**, from the first letter, in title and summary, without case and accents. No request, nothing stored, nothing in the address.
   While it holds text: only the matching articles as rows, `role="status"` with their number for screen readers. None: `nothing` and the row "Write to us". Escape or an empty field brings the page back.
   Before the scripts run the field does nothing, but the page below is complete.
3. Phone: `start` (h2, 18 px) with four rows: `edit-destination`, `print-qr-code`, `receipts`, `manage-subscription`. Then `allGuides` (h2) with the four groups as `<details>`: icons `start`, `design`, `stack`, `shield`, name, number of articles, `chevron-down`; inside the articles as rows. The anchors `#gettingStarted` and so on stay and open their group.
4. From 768 px: no "Start here"; the four groups open side by side in two columns, max width 1000 px, h2 20 px with the icon.
   One HTML for both widths: every article link once as `help-article-link` (20 in all), the four of "Start here" as `help-start-link`.
5. "Write to us": one link to `/support`, ground `evergreen-soft`, radius 16, `mail`, `write` and `writeText`, chevron.

## 2. `/help/[slug]`
1. Back link with `chevron-left`, 44 px, `muted`: `allGuides`. h1 (36 px, 40 px), `summary` in `muted` 17 px. Max width 760 px.
2. Steps: an `<ol>`, each with its number in a circle of 36 px (`evergreen-soft`, display 600), text 18 px, gap 26 px. The words of the steps do not change and get no bold parts.
3. Main button `openTool`, 56 px, full width on phones.
4. `next` (h2, 18 px) with the other articles of the group as rows. Then "Write to us" as above.

## Not in this card
`/faq` and `/support` get only what C-24 brought. The texts of the articles do not change.

## Files
May touch: `app/[lang]/help/`, `messages/help`, e2e. Not: `HELP_SLUGS`, structured data, `app/_lib/seo.ts`.

## Tests
- `help.spec.ts` keeps its checks in ten languages with two ordered changes: `help-title` shows `ask`, and the test opens the first group before it taps an article.
- New `e2e/new-look-help.spec.ts`, desktop and 360 px: the search finds the article of `searchExample` in all ten languages; a word that is nowhere shows `nothing`; Escape restores the page; an anchor opens its group; every article is reachable with the keyboard; axe in each state.
