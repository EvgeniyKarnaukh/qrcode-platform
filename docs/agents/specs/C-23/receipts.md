# C-27, part 3 · Receipts: exact specification

Mockups: `Receipts`, `Receipt`, `ReceiptDesktop`. Picture: `screens/8-receipts.png`. Rules and shared parts: `README.md`.
Texts: `bulk-scans-receipts-texts.json`, object `receipts` (goes into `messages/receipts`).

## List, `/dashboard/receipts`
1. Header without an active tab, back link "My codes", h1 `listTitle`. `listIntro` goes away here.
2. Rows with hairlines, the whole row is the link, at least 64 px high: left "10 codes" (`codeCount` of `messages/dashboard`, 500) and the date (15 px `muted`), right the amount (500, tabular) and a chevron.
   After the date, where it applies: "Link" for a purchase sold by Link; `statusRefunded` or `statusDisputed` in `alert`.
   The link's accessible name holds all of it.
- Empty: `empty`. The mockup's row "Agency, 1 month" is invented: this list holds purchases of codes, as today. Do not add subscriptions.

## One receipt, `/dashboard/receipts/[orderId]`
On the screen:
1. Back link `listTitle`. The amount: display font 600, 48 px (56 px from 640 px), then `paidOn` with the date of payment (`muted`). It is the h1 of the page: "€199.00", followed by a visually hidden `title`.
2. `statusRefunded` or `statusDisputed` as a line in `alert`. A test purchase: `testNotice` on `alert-soft`.
3. The money lines of `receiptRows` in their order, hairlines between them, numbers right and tabular, the total 600. Same words and numbers as the printed document: the mockup's three lines are an example.
4. Three facts (one column on a phone, three from 640 px): `title` with the number, and below it the label and date of `receiptDateRow`; `sellerLabel` with the seller (all lines as today: address, VAT number, `companyLine`);
   `buyerLabel` with `buyerLines`. Labels 14 px `muted`, values 15 px, line height 1.55, wrap anywhere.
5. Main button `savePdf`: `window.print()`, as today.

**On paper and in the PDF nothing changes.** Keep today's `ReceiptView` markup and classes, but render it only for print (`hidden print:block`), and everything above gets `print:hidden`. Both use the same helper
functions, so the numbers cannot differ. Header, footer, status lines and cookie notice stay out of the print.
- Not found: header, `notFound`.

**Sold by Link** (`link-receipt`): amount, `paidOn`, status, one line with `itemLabel`, `linkNote`, main button `openInvoice` (`link-invoice`, new tab) or `linkMissing`, then `linkRefund` (15 px `muted`). No "Save as PDF": it is
Link's document.

## data-testid
Keep `receipt-row` with `data-seller`, `link-receipt`, `link-invoice`, `link-invoice-missing`. New: `receipt-screen`, `receipt-print`, `receipt-amount`, `receipt-save`.

## Tests for the three parts
- `tender-batch`, `business-features`, `agency-ui`, `bank-invoices`, `managed-payments`, `accessibility`, `links`, `prerendered-query`, `new-look-codes`: new steps, every old check kept. The tender test's 60 seconds run from choosing the file to `bulk-ready`.
  `agency-ui` opens the scans menu as the viewer before it checks that `toggle-counting` is absent. `bank-invoices` looks for the number inside `receipt-screen`.
- New `e2e/new-look-many-codes.spec.ts`, `new-look-scans.spec.ts`, `new-look-receipts.spec.ts`, desktop and 360 px, in the manner of `new-look-codes.spec.ts`: every screen, sheet and menu, axe, no sideways scroll in en, de, uk, pictures attached. Also:
  - looking at a list (step 2) makes no code and takes no credit (database); a double tap on "Make" makes the list once;
  - a list with a bad row shows the row and keeps the pasted text; the names arrive in the export request and not in the page address;
  - scans: each sentence of point 4, 9 countries give 8 rows whose numbers add up to the total, "Keep" leaves counting on, stopping keeps the short link redirecting, the way back opens the code;
  - receipts: with `page.emulateMedia({ media: "print" })` only `receipt-print` is visible and holds the same number and total as the screen; on the screen only `receipt-screen`.
