# Compact interface style

> Since 26 December 2026 the signed-in pages and admin follow a newer look the founder approved:
> `docs/agents/specs/C-23/README.md`. This file stays the rule for the public pages. "My codes" keeps it until C-30.

Approved by the founder on 24 December 2026 on the mockup of "My codes"
(`docs/agents/specs/C-22/mockup.html`, screenshots next to it). He asked for the same style on
**every page** of the site. This file is the rule; page tasks point to it.

The idea in one line: show what a person needs now, keep the rest one tap away, and let one action
per block stand out.

## 1. Actions: three levels

| Level | Looks like | Use for |
| --- | --- | --- |
| Main button | `buttonPrimary`: filled evergreen, white semibold text, icon before the word where one fits | The one main action of a block or form: Make codes, Download PNG, pay, sign in |
| Bordered button | `buttonSecondary`, icon before the word where one fits | Submitting a secondary form inside a row that the person opened: Save, Create folder, Send transfer invitation |
| Quiet link | New class `quietLinkClass`, described below | Everything else that stands alone: Manage, Download all, SVG, Clear, Edit link, Design |

- At most **one** main button is visible per block. Two filled buttons side by side are wrong.
- **Quiet link:** colour `ink-soft`, 15 px, medium weight, **no underline**, no border, `min-height: 44px`
  so that it is easy to tap, gap 7 px, icon 18 px in `muted`. On hover and press the text turns
  `evergreen`. The normal `:focus-visible` outline stays.
- A quiet link always has an icon before the word, or a small chevron `›` (16 px) after it when it
  leads to another page. That sign replaces the underline, so a quiet link without one is wrong.
- **Links inside a sentence or paragraph keep `textLinkClass`** (coloured and underlined). Colour
  alone does not mark a link inside text (WCAG 1.4.1).
- Quiet links are real `<a>` or `<button>` elements: a link when it navigates or downloads from a
  URL, a button when it acts on the page.
- Labels are one or two words. The block around the link already says what it is about: "Manage"
  inside the plan block, not "Manage subscription". If the short word alone is unclear to a screen
  reader, `aria-label` holds the full phrase, and the phrase **contains the visible word**
  (WCAG 2.5.3).

## 2. Icons

- One component, `app/_components/icon.tsx`: `<Icon name="download" />`. Inline SVG, `viewBox 0 0 24 24`,
  no fill, `stroke="currentColor"`, stroke width 2, round caps and joins, `aria-hidden="true"`, 20 px by
  default. No icon library and no icon font: no new dependency.
- The paths are in the `P` object of the mockup. Copy them exactly.

| Name in code | Key in mockup | Meaning |
| --- | --- | --- |
| `download` | `down` | download a file |
| `chevron-down` | `chev` | opens or closes a row (turned 180° when open) |
| `chevron-right` | `right` | goes to another page |
| `search` | `search` | search and filters |
| `folder` | `folder` | folders and tags |
| `copy` | `copy` | copy to clipboard |
| `edit` | `edit` | edit |
| `design` | `design` | look of the code |
| `stats` | `stats` | scans, statistics |
| `print` | `print` | print |
| `send` | `send` | transfer, send to a person |
| `archive` | `box` | archive |
| `link` | `link` | web address |
| `save` | `save` | save a form |
| `plus` | `plus` | create, add |
| `close` | `x` | clear, remove a filter |

- One icon has one meaning on the whole site.
- **An icon without a word is allowed only for "copy".** Everywhere else the word stays next to the
  icon. An icon-only button is 46 × 46 px, has a `line` border and an `aria-label`.

## 3. Rows that open

- Long or rarely used parts are one row: icon, title, optional current value in `muted` on the right,
  chevron. Row height at least 50 px; the whole row is the tap target.
- Rows that belong together share one white card and are divided by a `line` border.
- Use native `<details>/<summary>`, unless the part has to be always open on a computer; then use a
  `<button aria-expanded aria-controls>`.
- A row that was opened stays open while the person works in it: saving a form or a server refresh
  must not close it.
- **Never hide behind a row:** prices, terms and consent, errors and warnings, payment problems, the
  main form of the page, or how to cancel.

## 4. Spacing and colour

- Existing tokens only (`app/[lang]/globals.css`). No new colours.
- On phones: page side margin 16 px, 14 px between blocks, 16 px inside a card, card radius 16 px,
  control radius 12 px.
- Status is an 8 px dot plus a word: `evergreen` dot when working, `alert` when not. Never a dot alone.
- Secondary facts are 14 px `muted`. Nothing is smaller than 14 px.

## 5. Phone and computer

- "Phone" is below Tailwind's `sm` (640 px). Pages must work from 360 px with no sideways scroll.
- Icons, quiet links, short labels and rows are the same at every width.
- Collapsing something that is open today is for phones, unless the page task says otherwise.
