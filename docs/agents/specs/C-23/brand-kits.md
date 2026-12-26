# C-26, part 1 · Brand kits: exact specification

Mockups: `Kits`, `KitNew`, `KitOpen`, `KitsDesktop`. Picture: `screens/4-brand-kits.png`. Rules and shared parts:
`README.md`. Texts: `kits-api-texts.json`, object `kits`; words of the designer come from `messages/code-style`.

## List, `/dashboard/brand-kits`
1. `AccountHeader`, tab Brand kits, back link "My codes". h1, main button "New kit" with `plus`, below it `used` (one
   sentence string with both numbers), then the status line.
2. A grid of tiles: 2 columns (gap 22 px 14 px), 4 from 640 px (gap 28 px 24 px). A tile is one button: quiet ground,
   radius 18, padding 22 px (26 px), inside it `StyledPicture` in the kit's **real** colours with radius 8; below it the
   name, 600 16 px, wraps. The tinted grounds of the mockup are only decoration: do not colour the ground.
3. No kits: the text `empty`. At the limit there is no main button, and `full` stands under `used`. Without the right to
   edit: no main button, tiles are not buttons, and `readOnly` under `used`. Plan without kits: header, h1, the note.

## Kit (sheet, phone and computer)
Picture (170 px on quiet ground, radius 20, padding 28 px), name as the sheet title, plain rows Rename and Delete (`alert`),
"Close". Rename leads to a sheet with the name field, "Save", "Close". Delete leads to the question `deleteTitle`,
`deleteText`, danger "Delete", quiet "Keep" with the focus. Status after success: `renamed`, `deleted`.

## New kit: its own screen at `?new=1` (so Back works)
Header back link "Brand kits" (from 640 px the back link stands above an h1 "New kit"). Without the right, or at the limit,
`?new=1` shows the list.
1. Preview: `StyledPicture` 150 px (260 px) on quiet ground, radius 24, padding 30 px (56 px). Under it the scan check: `ok`
   shows only the check icon and `scans` in `evergreen` 15 px 500; `checking`, `weak` and `fail` show today's texts
   (`weak` and `fail` in `alert`). `role="status"`. Saving is never blocked by it, as today.
2. Style: the four presets as today, 2 px border, radius 14, the chosen one `ink`.
3. Colour: six round buttons, 44 px, white ring and a 2 px `ink` ring on the chosen one: `#0B2A3B` ink, `#0B6B66` teal,
   `#1F4FA3` blue, `#A3401B` rust, `#6B3A8C` purple, `#A01F52` berry. `aria-label` = `color_*`, `aria-pressed`. A tap sets only the code colour. An own colour (see
   4) chosen: none is marked.
4. Rows with hairlines, 54 px, each a native `details` that opens in place: "Logo in the middle" (value: None, the icon's name or "Your
   logo"), "Frame with text" (value: None or the text), "More settings" (own colours, background, dots, corners, with the contrast warning). The controls inside are today's. An upload error and the
   contrast warning are visible also when their row is closed: a row with a problem is open.
5. Name field (visible label "Kit name"), main button "Save kit", full width, 56 px high. An error above the button.
From 640 px: preview left, everything else right, two equal columns, gap 56 px (one column below 860 px).
- Save: `createKit`; then the list with the status `saved`.
- `CodeStylePanel` also serves the free generator, /create and the code card: they must not change. Build the new
  arrangement as a new component in `dashboard/brand-kits/` and move shared pieces (preset thumbnails, logo picker, frame
  and shape controls) into small exported components that both use. Same functions of `qr-render`, same limits, same data.

## data-testid
Keep `brand-kit-usage`, `brand-kits-note`, `brand-kit-limit`, `brand-kit-row` (the tile's `li`), `brand-kit-title`, `brand-kit-create-form`,
`brand-kit-name`, `brand-kit-create`, `brand-kit-rename-name`, `brand-kit-rename` (submit), `brand-kit-delete` (row in the sheet),
`brand-kit-delete-question`, `-yes`, `-keep`, `style-*`, `logo-upload`. New: `brand-kit-new`, `brand-kit-open`, `brand-kit-sheet`,
`brand-kit-open-rename`, `kit-color-*`, `kits-status`.
