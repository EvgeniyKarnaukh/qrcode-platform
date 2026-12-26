# C-27, part 1 · Many codes: exact specification

Mockups: `Bulk`, `BulkCheck`, `BulkDone`, `BulkDesktop`. Picture: `screens/6-many-codes.png`. Rules and shared parts: `README.md`.
Texts: `bulk-scans-receipts-texts.json`, object `bulk` (goes into `messages/bulk-report` as `bulk`). Error texts, `rowProblem`, `destination`, `title`,
`noCredits` and `buyLink` stay in `messages/packs`.

One question per screen: add a list, look at it, take the files.

## Page, `/dashboard/bulk`
Header without an active tab, back link "My codes". Single `<main>`, header outside `Suspense` (as in C-30). Column 760 px.

### Step 1, add a list
1. h1 `title`, under it `balanceShort` (`muted`).
2. The drop area: 2 px dashed `#9fc7c1`, radius 24, quiet ground, padding 32 px 20 px (48 px 20 px from 640 px), centred: the tortoise (`LogoMark` drawing at 76 px, as in the
   mockup), `addTitle` (600 19 px), `addText` (`muted`), main button `chooseFile`, text button `pasteLinks`.
   - The button opens the file picker of the hidden `input[name="file"]` (keyboard and screen reader use the button; the input is not a tab stop).
     Choosing a file starts the check at once. Choosing the same file a second time must work (empty the input afterwards).
   - From 640 px a file can be dropped on the area; while it is over the area the border is `evergreen` and the title says `dropHere`. A drop
     elsewhere on the page must not open the file in the browser.
   - During the check the button is disabled and says `checking` (also announced).
3. `pasteLinks` opens a sheet: title `pasteTitle`, `pasteText`, the text area (8 rows, monospace, today's placeholder), "Next" and "Close". The text
   stays when the sheet is closed and when there is an error.
4. "Earlier lists" (h2, `download.earlier`) as rows: "24 codes" (`codeCount` of `messages/dashboard`, 500), date (`muted`), chevron; the whole row is the link to
   `?batch=…`. No earlier lists: no heading. `earlierHelp` goes away.
- **No credits:** `noCredits` as today (a team member sees `team.noCredits`), for the owner the main button `buyLink` to `/packs`, no drop area; earlier lists stay.
- No right: header, h1, `notAllowed` (`bulk-not-allowed`).

### Errors in the list
The step 1 screen stays; above the drop area a `role="alert"` box on `alert-soft`, radius 14: the error text and today's rows with a problem (up to 20).
It gets the focus. With pasted links the sheet opens again with the text kept, and the error is in the sheet. Too few credits: the text
`not-enough-credits`, for the owner also the link `buyLink`.

### Step 2, look at it (new)
1. Back link and h1 on the same page (no new address): the header's back link stays "My codes"; above the h1 a text button `otherList` with a
   chevron, which returns to step 1 with pasted text kept.
2. h1 `checkTitle`, focus lands on it. `checkText`.
3. The first 5 rows with hairlines: name (500), second line the link without `https://` (15 px `muted`, wraps anywhere). No name: the link is the first line and there
   is no second one. More than 5: `more`.
4. Main button `make` (full width on a phone), under it `takes`. While it runs: disabled, `making`. A second tap makes nothing twice.
5. An error here (credits just used up, sign-in ended) is shown above the button and the list stays.

### Step 3, the files (`?batch=…`)
1. Above, from 640 px, a back link with `title`; on phones the header's back link says `title`. Both go to `/dashboard/bulk`.
2. Centred: tortoise (`LogoMark` drawing, 104 px), h1 `ready`, `readyText` (17 px `muted`, max 420 px), main button `downloadAll`, under it two text buttons `addNames` and `onlyReport`.
3. `addNames` opens a sheet: title `download.reportTitle`, text `download.reportHelp`, fields `download.project` and `download.customer`, each with `optional`, buttons "Done" and "Close". Done keeps the
   names for both downloads and shows them under the buttons ("Bus stops · County Council", 15 px `muted`). They are never saved or put in the page address.
4. The two downloads send exactly the same GET requests to `/dashboard/export` as today (`batch`, `project`, `customer`, `file=report`).
- A `batch` that is not in this account: step 1, as today.

## Server
- `modules/bulk/server/create.ts`: move the parsing, the checks and the Google check of `createCodesFromList` into a function both use, and export
  `checkCodeList(accountId, text)`. It returns the same errors, or `{ ok: true, count, balance, rows }` with the first 5 rows. It writes nothing and takes no credit.
- New server action `checkBulk` beside `createBulk`: the same sign-in and `codes.create` checks and the same size limit, counted in bytes of the text.
- **`createBulk` trusts nothing from step 2.** It gets the whole text again and does every check itself, as today. All or nothing stays.
- The file is read in the browser (`file.text()`, more than 1,000,000 bytes: `file-too-big` without sending it) and travels as `list`.
- Unit tests: the check returns the count and rows without a write; the same errors as creating; creating still refuses a bad row that the check never saw.

## data-testid
Keep `bulk-create-form` (the form around the input and later the main button of step 2), `bulk-ready` with `data-count`, `download-batch-zip`, `download-batch-report`, `report-project`,
`report-customer`, `earlier-lists`, `bulk-not-allowed`. New: `bulk-choose`, `bulk-paste`, `bulk-paste-next`, `bulk-check` with `data-count`, `bulk-make`, `bulk-other-list`, `bulk-error`,
`bulk-add-names`, `bulk-names-done`.
