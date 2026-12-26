# C-23 and the cards after it: the new look of the account

The founder approved this look on 26 December 2026, after seeing all ten sections. It **replaces**
`docs/design/compact-style.md` on every signed-in page and in admin. The public pages keep their look.

- `mockups/*.dc.html`: one file per screen. Read them as text: every size, colour and English word is in
  the inline styles. `<sc-if>` is a condition, `<sc-for>` a loop, `{{ }}` a value. Do not copy the
  markup or the script; build it with React, Tailwind and the tokens of `globals.css`.
- `screens/*.png`: the first column ("Сейчас") is the old page, the others are the new one.
- One file per section with its exact specification (`team.md` first). Claude adds the others before
  their card becomes `ready`.

**What wins:** look, sizes, order and English words: the mockup. Behaviour, roles and states it does not
show: the section file, then this file. Data in the mockups is invented.

## 1. The idea

1. A page shows **what you have**, not forms. Adding or changing something opens a sheet.
2. **One main button** per screen, named with one or two words.
3. Rare actions sit behind the three dots of the thing they act on.
4. Plain rows with hairlines on white ground. No cards inside cards, no borders around lists.
5. One question per sheet. Something that cannot be undone asks first, and focus lands on the safe answer.
6. Errors, warnings, prices, consents and a newly made secret are never behind a tap.

## 2. Measures

| What | Value |
| --- | --- |
| Ground | `bg-white`, not `bg-ground` |
| Text | `ink`; second line `muted`, 15 px |
| Hairline | 1 px `line` |
| Quiet fill (Close button, bars) | `#eef5f4`: add it as `--color-quiet` in `globals.css` |
| h1 | `font-display` 600, 36 px phone, 40 px from 640 px, line height 1.08, tracking -0.02em |
| Sheet title (h2) | same font, 25 px |
| Main button | `evergreen`, white, 600 16 px, min height 48 px, radius 12, padding 0 22 px (with an icon 0 18 px 0 14 px) |
| Quiet button | quiet fill, `ink`, otherwise the same |
| Danger button | `alert`, white, otherwise the same |
| Field | height 56, 1.5 px `line-strong` border, radius 12, 17 px text |
| Page | max width 760 px plus padding; padding 20 px on phones, 56 px 32 px 64 px from 640 px |
| Smallest tap area | 44 × 44 px |

Put the three button classes next to the existing ones in `app/_components/chrome-classes.ts` under new
names (`accountPrimary`, `accountQuiet`, `accountDanger`). Do not change the existing classes: public
pages use them.

## 3. Shared parts (built once, in C-23, in `app/_components/account/`)

### `account-header.tsx` (server)
- **Below 640 px:** one line, 60 px high, no border. Left: chevron and the name of the page above
  ("My codes" for a section, the section name for a page inside it), 16 px `muted`, 44 px high. Right:
  the tortoise mark (`LogoMark`, 32 px) linking to the home page, `aria-label` = brand name.
- **From 640 px:** the mark (34 px) and tabs in a `nav` (label: existing `account` text), 64 px high,
  hairline below: My codes, Clients, Team, Own domain, Brand kits, API. The active tab has
  `aria-current="page"`, weight 600 and a 2 px `ink` line at the bottom; the others are `muted`, 500. The
  tabs may wrap; the page must not scroll sideways at 640 px in German or Ukrainian.
- Tab texts: existing strings (`site.dashboardUi.title`, `dashboard-team` clients and team, `domains.nav`,
  `brand-kits.heading`); "API" is the same word in every language. Own domain only with
  `customDomainsEnabled()`, API only with the `api.manage` permission, exactly like the links in
  `dashboard/page.tsx` today. These need the account, so load them in `Suspense` with a fallback of the
  same height (no layout shift).
- There is **no language switch** in this header.
- C-30 adds the round account button: see `codes.md`, section 1.

### Footer
- The page area above it has `min-height: 100dvh`, so on a phone the footer starts below the first screen.
- `SiteFooter` gets an optional `languages` prop that shows the existing `LanguageSwitcher` in the footer,
  on its own line under the legal text. Account pages set it. Public pages do not change.

### `sheet.tsx` (client)
- A native `<dialog>` opened with `showModal()`. Props: `open`, `onClose`, `label`, `children`, `testId`.
- **Below 640 px:** at the bottom of the screen, full width, radius 24 px on top, padding 28 px 20 px 32 px plus
  `env(safe-area-inset-bottom)`, content gap 18 px, max height 90dvh with its own scroll.
- **From 640 px:** in the middle, 440 px wide, radius 20 px, padding 28 px. Backdrop `rgb(11 42 59 / .38)`.
- Closes with its Close button, Escape and a tap on the backdrop; never while its action is running.
- Focus: the first field of a form; the safe button ("Keep") of a question; otherwise the first button. After
  closing, focus goes back to the button that opened it, or to the page's main button if that is gone.
- When one sheet leads to another (three dots, then "Change role"), close the first **before** opening
  the second, or focus will not return. The `close` event of a dialog arrives late: it must not close
  the sheet that has just opened.
- The page behind does not scroll on a phone. Slide-in of at most 200 ms, none with
  `prefers-reduced-motion`.

### `row-menu.tsx` (client)
- A button with three dots (44 × 44, `muted`, new icon `dots` in `icon.tsx`; three filled circles,
  radius 1.7), with an `aria-label` that names the thing ("Options for anna@…"), `aria-haspopup="dialog"`,
  `aria-expanded`.
- **Below 640 px** it opens a sheet: name of the thing (600 18 px), its second line, the actions as plain
  rows of 52 px (500 17 px), then the quiet button Close over the full width.
- **From 640 px** it opens a small panel under the button, right edges aligned: 230 px, white, hairline
  border, radius 14, shadow `0 12px 32px rgb(11 42 59 / .16)`, padding 6 px 14 px, the same actions, no
  name and no Close. It closes with Escape, a click outside and scrolling. The last row's panel must not
  be cut off.
- Destructive actions are last and in `alert`.
- Use plain buttons, not `role="menu"`.

### Feedback
- An error stays **inside the open sheet**, above the buttons, `role="alert"`, `alert` colour; what the
  person typed stays.
- Success closes the sheet and the list shows the result. One `role="status"` line per page, under the
  heading, says it in words; it is empty until then and takes no space while empty.
- While an action runs, its button is disabled and a second tap does nothing.

## 4. Rules for every section

- Behaviour, permissions, server actions, routes, limits and emails do not change. This is a new look.
- Everything a role could do before is still possible; what it cannot do is not shown.
- All words from catalogs, in all 10 languages. Where a section has a `*-texts.json`, copy its strings
  exactly. Delete catalog keys that nothing uses any more.
- Long emails and names wrap (`overflow-wrap: anywhere`), nothing scrolls sideways at 360 px in en, de, uk.
- WCAG 2.2 AA; every sheet, menu and question passes axe while it is open.
- Keep the existing `data-testid` values where the thing still exists. e2e steps change to match the new
  way (open the sheet first), but **every check stays**. Never delete or weaken one.
- `app/[lang]/dashboard/confirm-action.tsx` stays until its last user is gone.

## 5. Pictures

Codex has no browser, so Claude compares every PR with the mockup and pushes small look fixes
itself. To make that quick, the e2e spec of the section attaches full-page pictures of each state (page,
each sheet, menu) at 360 and 1280 px with `info.attach`, as `e2e/confirm-delete.spec.ts` does.
