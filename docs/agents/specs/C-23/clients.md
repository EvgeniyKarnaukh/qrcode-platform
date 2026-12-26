# C-25, part 1 · Clients: exact specification

Mockups: `Clients`, `Client`, `ClientAdd`, `ClientDesktop`. Picture: `screens/2-clients.png`. Rules and
shared parts: `README.md`; use the parts from C-23, do not make second versions. Texts:
`clients-domain-texts.json`, object `clients`. The strings not in it exist already.

## List, `/dashboard/clients`
1. `AccountHeader`, tab Clients, back link "My codes".
2. h1 "Clients", main button "Add client" with `plus` (only `clients.manage`), below it "4 of 25 workspaces",
   then the status line.
3. Active clients as rows. The **whole row is one link** to the client: avatar as on Team but with a
   12 px radius, first letter of the name; name 600 17 px, wraps; second line `clientCodes` (plural); chevron
   right. No dots in the list.
4. Archived clients, if any: a closed native `details` with the summary "Archived" and their number;
   inside, the same rows, and for `clients.manage` the text button "Restore client" beside each row (never
   inside the link). An error of it shows under the row.
5. No clients: the text `noClients`; the main button is above it.
- Plan without clients: header, h1, the existing note with its link.

## Client, `/dashboard/clients/[id]`
1. `AccountHeader`, tab Clients, back link "Clients". From 640 px the back link stands above the h1.
2. h1 = name, wraps; three dots on the right. Under it the contact email, `muted`, if there is one, and
   "Archived" if it is.
3. The sum of all scans of the rows: `font-display` 600, 72 px (88 px from 640 px), `evergreen`, formatted for the
   language. Under it the existing `reportPeriod`, `muted`.
4. One entry per code: name (500, link to its scans page) left, number (600, `tabular-nums`) right; under them
   a bar 8 px high, radius 4, quiet ground, `aqua` fill, width = scans / highest scans of this client. With 0
   scans the bar is empty. Bars are `aria-hidden`. Keep the order the server gives.
5. "Download report" (quiet button, the existing CSV link with `download`).
- No codes: `noCodes`, no number, no button. Report not in the plan: the existing text with the plans link,
  and the names of the codes without numbers and bars.
- **Dots:** Edit details · Print report · Archive client (or Restore client). Print is for everyone who sees
  the report; the other two only with `clients.manage`. Nothing to show: no dots.
- Archive runs at once, because it can be undone, and stays on the page. An error stays in the open menu.
- **Print:** the printed page is today's: name, period, the table with code, short link and scans. Keep that
  table in the page as `hidden print:table` and hide the new screen parts in print.

## Add and Edit (sheet)
- Titles "Add a client" and "Edit details". Fields "Client name" and "Contact email (optional)" with today's
  limits. Buttons "Add client" or "Save" (main) and "Close". Status after success: `saved`.

## data-testid
Keep `client-usage`, `clients-plan-note`, `client-row` (with `data-archived`), `client-detail` (the link; its name
in a span `client-name-text`), `client-code-count`, `create-client-form`, `rename-client-form`, `client-name`,
`client-email`, `create-client`, `rename-client`, `archive-client`, `edit-client` (menu action),
`client-report-csv`, `print-report`, `client-report`, `client-report-row`, `client-scans`. `client-scans` and
`client-report-row` belong to the visible entries; the print table has no test ids except `client-report`. New:
`open-add-client`, `client-menu`, `client-total`, `archived-clients`, `clients-status`.
