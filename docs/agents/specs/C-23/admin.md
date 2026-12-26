# C-29 · Admin: exact specification

Mockups: `Admin`, `AdminReport`, `AdminCodes`, `AdminDesktop`. Picture: `screens/10-admin.png`. Rules and shared parts: `README.md`.
Texts: `admin-texts.json`, **English only** (its `_note` says where each object goes). All other words exist already.

Who may enter, server actions, what they do, notices, limits, emails and the printed invoice stay exactly as they are. Everything an admin can see or do today is still possible.

## Language and time
- The panel is English. The nine other files of `messages/admin` become one-line re-exports, as in `messages/admin-invoices`, so that no page is half translated.
- Every time on these pages is **Dublin time** (`Europe/Dublin`), without "UTC": `today, 18:40`, `tomorrow, 09:15`, otherwise `18 Dec, 18:40`; the year only when it is not the current one. One helper in `_lib`, with unit tests (summer time, midnight, New Year). "Today" and "this month" in the sales numbers keep today's UTC limits.

## Frame (`_lib/frame.tsx`)
- Header, 60 px, hairline below, hidden in print: the mark (32 px) linking to the home page (`aria-label` = `nav.site`), then the seven tabs in a `nav`, in today's order. Tabs 600 15 px, full height, padding 0 11 px (14 px from 640 px); active: `ink`, 2 px `ink` line, `aria-current="page"`; others `muted`.
  On a phone the row of tabs scrolls sideways inside itself, without a scrollbar; the active tab is brought into view. The page itself never scrolls sideways.
- `<main>` on white, measures as in `README.md`. Under it one quiet line, 15 px `muted`: `signedInAs` and the link `nav.site`; hidden in print. No `SiteFooter`.
- Notices: one `role="status"` line under the h1, `ink` for success, `alert` for the bad ones, as in the other sections.
- The guard still runs inside each page, and everyone else gets the 404.

## 1. Today, `/admin`
1. h1 `nav.overview`. The Google warning `linkCheckOff` stays above everything else, `role="alert"`, on `alert-soft`.
2. Reports wait: block `#ffece5`, radius 20 px, padding 22 px: `reportsWait` (display 600, 25 px), `answerFirst` with the nearest deadline, main button `look` to `/admin/reports`. Some are late: `lateReports` in `alert` in place of `answerFirst`.
   None: the same block in `evergreen-soft` with the mark and `allAnswered`. `getOverview` returns one more field for this, the nearest deadline.
3. `monthSales` (`muted`) and the amount (display 600, 72 px, 88 px from 640 px, `evergreen`; it must fit at 360 px, so make it smaller for long amounts). Several currencies: one under another. No sales: €0.
4. Rows with hairlines, label left, number right (600, tabular). A row that has a list is a link to it, with the same address as today. Always: `paidToday`, `paidMonth`, `working`, `accounts`, `refunded`. Only when not 0: `paused`, `disputed`, `archived`, `waitlist`.
- From 640 px two equal columns, gap 56 px, max width 900 px: block 2 left, 3 and 4 right.

## 2. Reports, `/admin/reports`
Without parameters it shows **one open report, the one with the nearest deadline**. After a decision the next one comes by itself.
1. `position` (or `lastOne`) in `muted`, h1 `reported` by category, the notice of the last decision.
2. Facts as rows, label left `muted`, value right 600, long values wrap anywhere and are shown **in full**: `codeOpens` with the whole address as plain text, never a link; `code` with the slug, linking to the code's page; `codeStatus`; `reportedBy` with the email or `visitor`; `received`; `answerBy`. Late: the existing `overdue` words in `alert`.
   What the visitor wrote: `theyWrote` as label and the text below it, line breaks kept.
3. Field `whatChecked`, placeholder `savedInLog`, max 2000. At the bottom of the screen on a phone, under the field from 640 px (max 420 px wide): quiet `linkSafe` and danger `pauseCode`, equal width, 56 px.
   - Empty note: nothing is sent, `writeFirst` in `alert` under the field (`role="alert"`, tied to it), focus into the field.
   - **Enter in the field sends nothing.** Today it would take the first button; a decision needs a tap on its button.
   - While one runs both are disabled. After it focus goes to the h1 of the next report.
4. Text button `allReports` leads to `?status=open`.
- No open report: centred, the mark, h1 `allDone`, `everyAnswered`, `allReports`.
- **The list**, `?status=open|actioned|dismissed|all`: h1 `allReports`, the four existing filters as links, rows as in point 3 below: first line the category, second the slug and the time received, right the status word. A row leads to `?report=<id>`: an open report as above, a decided one as facts only, with `decision` (time) and `note`. A link `oneByOne` while open ones exist.
  An unknown id shows the list with the notice `failed`.

## 3. Lists: codes, orders, users, waitlist, invoices
All five share one form and one component:
1. h1, then a search field (`type="search"`, `aria-label` and placeholder: the existing placeholder of that page), sent with Enter or the magnifier button inside it (44 px, `find`). Invoices have no search, as today.
2. Codes and orders: the statuses of today as a line of links, `all` first, the active one 600 with a 2 px line and `aria-current="page"`; on a phone the line scrolls inside itself. Search and filter keep each other and `owner`.
3. The count, 15 px `muted`. Then rows with hairlines, at least 64 px, **the whole row is one button or link**: first line 600, second line 15 px `muted`, right one word 600 15 px.
   **Every line stays on one line** and ends with "…" if it is too long: the founder asked for it on 24 December. The full value is one tap away, wrapped and complete.
4. `Pager` with quiet buttons. Empty: the existing sentence.

| List | First line | Second line | Right | Tap |
| --- | --- | --- | --- | --- |
| Codes | name, or the slug without a name | where it opens, without `https://` | status: `evergreen` when it works, `alert` when it does not | the code's page |
| Orders | `codesCount` when the order holds codes, else the sku | email, date, `test` if it is a test order | the amount in `evergreen` when paid; else the status word, `alert` for refunded and disputed, `muted` for the others | sheet: every column of today's table; main button `openCode` or `openInvoice` where today's table has a link |
| Users | email | `codesCount` | | sheet: email, joined, last sign-in (`never`), codes; main button `seeCodes` |
| Waitlist | email | plan, date | | sheet: email, plan with period, company, joined |
| Invoices | number | organisation, date of issue | the status: `evergreen` paid, `alert` overdue, others `ink`; then `test` | the invoice's page |

- Sheets: the facts as rows, then the button, then `close`. One client component for all; it gets its text from the server.
- Codes with `owner`: `ofOwner` with the whole address and the link `showAll` under the h1.
- Waitlist: `downloadCsv` as a text button next to the count. The sentence `missing` stays.

## 4. One code, `/admin/codes/[id]`
1. Back link "Codes". h1: the slug; under it the name. Then the status word in its colour and, when paused, `pausedWhy` with the note.
2. Facts as in 2.2: short link, `opens` (whole, plain text), owner (link to the owner's codes), paid, created.
3. One button by state: works → danger `pauseCode`; paused → main `restore`; otherwise none. Beside it quiet `checkLink` when there is an address.
   - `pauseCode` opens a sheet: `pauseQuestion`, the existing `pauseHelp`, field `why`, danger `pauseCode`, quiet `keep`. `restore`: `restoreQuestion`, field `whatChecked`, main `restore`, quiet `close`. Same actions, same field names.
   - Focus lands in the field. Enter in it sends nothing.
4. Below, each with an h2 (20 px) and rows with hairlines: reports, link checks, log, orders, with everything they show today. An empty one is left out.

## 5. Invoices
**List**: main button `newInvoice` leads to the new page **`/admin/invoices/new`** (add it to `app/_lib/seo.ts` like the others). `intro` stays under the h1. `bankMissing` stays an alert.
**New invoice**: back link, h1, `help`, the same form in one column (max 560 px) in three groups with h2 `groups`: customer (name, email, taxId, reference), address (line1, line2, city, postalCode, country), invoice (codes, total, split line, dueOn). `abroad` and the errors as today, the main button at the end.
   One form makes one invoice: a refused form comes back filled in with the same `id`; a new visit from the list starts empty with a new `id`, also when the browser kept the old page.
**One invoice**: back link, h1 the number alone, the status in its colour, notice.
- Waiting or overdue: main `markPaid`, quiet `print`; three dots (`options`): Cancel invoice (danger).
- Paid: main `print`; three dots: `recordRefund` (danger). The email was not sent: `emailMissing` with a quiet `sendEmail` above everything.
- Refunded: main `print`, then `refundAgain` with a quiet `refundRetry`. Canceled: main `print`. No bank details: `bankMissing`, as today, no print button.
- Three sheets with the existing fields, explanations and check boxes: mark as paid (`payHelp`, `receivedOn`, `bankReference`, `confirm`, main `pay`, quiet close); cancel (`cancelHelp`, `cancelNote`, danger, quiet `keepInvoice`); refund (`refundHelp` in full, `refundNote`, `refundConfirm`, danger, quiet `keepCodes`). Never make these shorter: they move money and stop codes.
  A sheet closes when the server has answered, whatever the answer; the notice stands under the h1.
- Invoice and credit note: two links with the 2 px line. The document keeps its markup, screen and print look, inside a hairline frame on the screen; on a phone it may scroll inside the frame. **On paper nothing changes.**
- History: h2 and rows, as today.

## data-testid
Keep `admin-main`, `admin-nav-email`, `admin-row-<id>`, `admin-link`, `admin-email`, `admin-destination`, `admin-code-status`, `admin-order-status`, `admin-invoice-email`, `admin-report-<id>`, `admin-report-destination`, `admin-report-email` (inside the row, sheet or page that shows the value now) and all `invoice-…` and `credit-note-document`.
`invoice-new` is now the link to the form; `invoice-pay-form`, `invoice-cancel-form`, `invoice-refund` are the forms in the sheets. New: `admin-list`, `admin-sheet`, `admin-reports-wait`, `admin-reports-done`, `admin-report-note`, `admin-report-safe`, `admin-report-pause`, `admin-report-hint`, `admin-code-pause`, `admin-code-restore`, `admin-code-sheet`, `admin-code-check`, `invoice-pay-open`, `invoice-options`, `invoice-cancel-open`, `invoice-refund-open`.

## Files
May touch: `app/[lang]/admin/`, `modules/admin/server/overview.ts` (one field), `app/_lib/seo.ts` (one line), `messages/admin`, `messages/admin-invoices`, `app/_components/account/` only if a shared part truly lacks something and without any visible change elsewhere, e2e and its helpers. Not: the server actions' behaviour, `modules/safety`, `modules/billing`, `modules/codes`, `modules/auth`, migrations, `/report`, emails.
Delete `cardClass`, `tableClass`, `smallButton` and other classes and words nothing uses any more.

## Tests
- `bank-invoices` and `refunded-stays-off`: new steps, every old check kept.
- `admin-mobile-tables` now tests the lists, with the same data. Its old checks become: each value in a row takes one line; the page never scrolls sideways at 360 px; the row's link or button leads to the same place as before; the full email and address, letter for letter, are on the sheet or page behind the row. The before and after pictures of the old tables go away. This change of the checks is ordered here.
- New `e2e/new-look-admin.spec.ts`, desktop and 360 px, in the manner of `new-look-many-codes.spec.ts`: every page, state, sheet and menu above, axe while each is open, no sideways scroll, pictures attached. Also:
  - signed out and signed in without admin rights: 404 on every admin address, the new one too;
  - reports: an empty note and Enter change nothing in the database; "Link is safe" leaves the code working and brings the next report; "Pause code" pauses it, closes the other open reports on that code, and its short link shows the safety notice; the destination is not a link.
    Other tests make reports too: use `?report=<id>` for your own and check the order only with deadlines you set yourself;
  - the pause sheet with "Keep it working" changes nothing;
  - a refused invoice form keeps what was typed; after issuing one invoice, "New invoice" is empty and the second one gets its own number;
  - Back after a decision or a payment never does it twice.
