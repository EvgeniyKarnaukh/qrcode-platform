# C-27, part 2 · Scans of a code: exact specification

Mockups: `Scans`, `ScansMenu`, `ScansDesktop`. Picture: `screens/7-scans.png`. Rules and shared parts: `README.md`.
Texts: `bulk-scans-receipts-texts.json`, object `scans` (goes into `messages/analytics`).

## Page, `/dashboard/scans/[id]`
1. Header with the tab My codes active, single `<main>`. The way back goes to **the page of this code**, `/dashboard/codes/[id]` (the mockup is older than that page):
   text `backToCode`, in the phone header and above the h1 from 640 px.
2. h1: the name of the code (or its slug), right of it the three dots (`options` as label). The page title in the browser stays as it is.
3. Counting is off: `countingOffHint` in `alert` under the h1.
4. The number: display font 600, 72 px (88 px from 640 px), line height 1, `evergreen`; it must fit at 360 px with 7 digits (smaller font, never cut). Under it one sentence, `muted`,
   chosen by the plural form of the total:
   - no comparison (plan without `advanced_stats`): `scansPlain`;
   - previous period 0: `scansNone`; both totals equal: `scansSame`; otherwise `scansMore` or `scansLess` with the number without a sign;
   - totals differ but the change rounds to 0 %: `scansPlain`, because "as many as" would be false.
   Keep `scans-comparison` on this sentence when there is a comparison. The number and the sentence are read as one by screen readers.
5. The chart: 130 px high (210 px from 640 px), bars `#9adfd6`, the last day `evergreen`, 4 px top radius; gap 12 px for 7 days, 4 px for 30, 2 px for 90, none above. One bar per day as
   today, a day without scans is a 2 % line in `line`. Hover title as today. Hidden from screen readers; the numbers are in the table (menu). Below: `from` left, `today` right, 14 px `muted`, hairline above.
6. Periods: a segmented control on quiet ground, radius 12, padding 4 px, segments 44 px high, the chosen one white with a soft shadow and `aria-current="page"`. They stay links
   (`?days=`). Texts: `shortDays` 7, 30, 90; `shortMonths` 6; `shortYear`; each with the full `periodDays` as `aria-label`. Phone: full width, under the chart. From 640 px: 420 px, right of the
   number. Without `advanced_stats` only the first three, and `advancedNote` with the plans link under it (15 px `muted`, `advanced-stats-note`).
7. Countries, Devices, Systems: three buttons with `aria-pressed` in a group (`breakdown`), 48 px, 600; the chosen one `ink` with a 2 px line, the others `muted`. No page load. One list is shown:
   name left, today's `shareValue` right (number and percent: the mockup shows only the percent, but nobody should lose the number), below a bar of 8 px, quiet ground, `evergreen` fill. The first 7 rows; if there
   are more than 8, an eighth row `otherRows` adds up the rest.
- No scans in the period: the big 0, the sentence, the periods and `noScans`; no chart and no lists.

## The three dots, in this order
1. `downloadTable`: the same CSV link as today, only with `advanced_stats` (`scans-daily-csv`).
2. `perDay`: a sheet with today's table, newest first, own scroll.
3. `stopEmail` or `startEmail`, runs at once. The status line then says `digestOff` or `digestOn`. It stays the setting of the person, for all codes.
4. `stopCounting` (then the question `stopTitle`, `stopText`, main button `stopYes`, quiet "Keep" with the focus) or `countAgain` (at once). Only with `codes.edit`. `toggle-counting` is on this row.
   It is not `alert` red: nothing is lost and the code keeps working (ADR 0003, ADR 0008).
5. `privacyTitle`: a sheet with `privacyText`, then `utcNote`, and "Close".

The two server actions keep their checks; they return a result so that an error can be shown in the menu. They also refresh `/[lang]/dashboard/codes/[id]`.

## data-testid
Keep `scans-daily-csv`, `scans-comparison`, `advanced-stats-note`, `toggle-counting`. New: `scans-total` with `data-total`, `scans-menu`, `scans-period-7` and so on, `scans-cut-country`,
`-device`, `-os`, `scans-per-day`, `scans-digest`, `scans-how`, `stop-counting-yes`, `stop-counting-keep`, `scans-status`.
