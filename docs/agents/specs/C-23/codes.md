# C-30 · My codes: exact specification

Approved by the founder on 26 December 2026. Mockups: `Codes`, `CodesSearch`, `CodesNew`, `CodesMenu`, `CodesEmpty`, `CodesDesktop`,
`CodeOpen`, `CodeMore`, `CodeEdit`, `CodeDesktop`. Pictures: `screens/11-…`, `12-…`, `13-…`. Rules and shared parts: `README.md`.
New texts: `codes-texts.json` (namespace `dashboard`). All other words exist: `site.dashboardUi`, `dashboard`, `dashboard-team`, `packs`, `pricing`,
`data-export`, `analytics`, `domains`, `brand-kits`, `code-style`. This replaces the look of C-22.

The page shows only the codes. A code has its own page. Everything about the account is under the round button.

## 1. Account button and account sheet
- `AccountHeader` gets the round button: 40 px on phones, 44 px from 640 px (tap area 44 px), ground `#ddf3ef`, first letter of the signed-in email,
  `font-display` 600, label `openAccount`, `aria-haspopup="dialog"`, `aria-expanded`.
  - **Phone:** only on My codes: tortoise left, button right, no back link. All other pages keep back link and tortoise.
  - **From 640 px:** on every account page, at the right end of the tabs. Loaded in `Suspense` with an empty circle of the same size.
- It opens a `Sheet` on phones and a panel from 640 px (340 px wide, right aligned, closes like the `RowMenu` panel). Content, in groups with hairlines:
  1. The signed-in email (600 18 px, wraps). Second line: plan name and `dateLines` (`muted`; a status that is not good comes first, in `alert`). On the
     right the text button "Manage" (`manage-subscription`, same action, same errors under it). No subscription, or not the owner: only the email.
  2. More than one account: the switcher (select "Account" and "Switch account"), same action.
  3. **Phone only:** Clients, Team, Own domain, Brand kits, API with the same conditions as the tabs. On the right in `muted`: number of active clients,
     `people` (team members with the owner), the host if there is exactly one active domain, number of kits. If a number cannot be read, or the plan does not
     include the section, the row stands without it.
  4. Receipts (owner only) · Folders and tags (`codes.edit`) · Download everything · Language: the row holds the existing `LanguageSwitcher`.
  5. Sign out: the same `POST` form.
- Rows are 50 px high, 500 17 px.

## 2. List, `/dashboard`
1. Header, h1 "My codes", main button "New code" with `plus`.
2. One line, `muted`: `codeCount` (all codes of the account that are not archived) and, if the account has credits or the user is not its owner, `creditsLeft`,
   separated by a middle dot with spaces. On phones the search icon (`search`, 23 px, 44 px area, label `searchShort`, `aria-expanded`) at its right end.
3. In somebody else's account: `inAccount`, `muted`, under that line.
4. **Payment problem** (`past_due`; owner): a box in `alert-soft`, radius 14, padding 16 px, with `pastDue` and the button "Manage subscription". Always visible, above the
   list. This warning must never exist only inside the sheet.
5. **Search:** closed on phones until the icon is tapped; open when any filter is active; always visible from 640 px (field and chips in one line that may wrap). Field with the icon
   inside, `searchPlaceholder`, same 250 ms delay and the same address parameters as today.
6. **Chips**, 44 px high, fully round, quiet ground, the chosen one `ink` with white text, `aria-pressed`: `allCodes` (clears everything), the first four folders by name,
   `archived`, `filters`. "Filters" opens a sheet with the selects folder, tag, client, status, a main button "Close" and the quiet button `clear`; a change works at once, as today. It is
   marked as chosen when a filter is on that no other chip shows.
7. While something is filtered, `found` stands in place of the count (`role="status"`, `data-count`); nothing found: `noResults`.
8. **Rows:** each is one link to the code's page. Picture 56 px (64 px) in its real look, `aria-hidden`; name 600 17 px, wraps (no name: the slug); second line where it opens, without
   `https://`, one line with an ellipsis; from 640 px the folder (150 px, `muted`); scans of 30 days (`compactScans`; counting off: `cardCountingOff`); chevron. Padding 14 px 0.
   - A code that is blocked, refunded or disputed shows that status in `alert` in place of the second line. An open transfer shows `pendingTransfer` as a third line.
9. **Archived codes:** a closed native `details` under the list (`archived` text with the number, shared chevron), open when filtered, as today.
- **New code** opens a sheet: "One code" → `/create` (owner only), "Many codes at once" → `/dashboard/bulk` (`codes.create`). Under them, with credits: the plural `credits.dashboardNote`
  and `creditNote`; owner without credits: the link `packsLink`. If only one of the two is allowed, the button goes there directly; if none, there is no button.
- **No codes, no labels, no filter:** `CodesEmpty`: tortoise 96 px (112 px), `emptyTitle` (40/52 px), `emptyText`, "New code" 56 px high. In somebody else's account without the right to create: only the sentence `empty`.
- The page area is at most 900 px wide (list and code).

## 3. Code, `/dashboard/codes/[id]` (new route)
Signed out → login with `next`. No `codes.read`, unknown, foreign or unpaid code → `notFound()`. `noindex`, like the scans page (`seoMetadata`). Loads **one** code, never the whole
list: add a read-only `getOrganizedCode(ownerId, id)` to `modules/codes/server/organization.ts`, filtered by owner in the query, with a test that a foreign id returns nothing.
1. Back link "My codes": it returns to the list as it was, with search and filters. h1 = name or slug; dots on the right.
2. Status: `works` with the check icon, `evergreen` 600; archived: `archivedStatus`, `muted`; blocked, refunded, disputed: their text in `alert`, no check icon.
3. Picture 264 px (320 px from 640 px), alt as today, then "Download PNG" (main, 56 px, `download` icon) and "SVG" (quiet, 56 px). Same files and names as today.
4. Rows with hairlines:
   - **Opens:** the full address or `kind: summary`, wraps. "Edit".
   - **Short link:** without `https://`. "Copy" with icon, then "Copied" for 2 s, announced; if the browser refuses, `copyFailed` and the full link, as today.
   - **Scans:** `compactScanPeriod` → `/dashboard/scans/[id]`. **Design** → `?design=1`. **PDF and print** → sheet with today's print sizes, PDF and Print.
5. Open transfer: `pendingTransfer` as text above the rows and the text button `cancelTransfer`.
6. From 640 px: two columns, 320 px and the rest, gap 64 px: picture and downloads left, everything else right. Below 860 px: one column.
- **Dots:** Folder and tags · Client · Short link domain · Transfer to someone · Archive or "Move back to active", with exactly today's conditions. Second line of the menu: folder and client.
  Each of the first four opens a sheet with today's fields, help text and action, main button "Save" (transfer: "Send transfer invitation") and "Close". Archive runs at once, because it can be undone; the page stays.
- **Edit sheet:** title `editTitle` (other types of code: `editContent` and the form of that type), fields `linkLabel` and `name`, the sentence `same`, "Save", "Close". Success: the sheet closes, the status line says `saved`.
- **No right to edit, or the code is stopped:** no Edit, no Design, no dots without an action. Downloads, copying and scans stay.
- **Design, `?design=1`:** its own screen in the arrangement of "New kit" (`brand-kits.md`), with the component built in C-26: back link = name of the code, h1 `designTitle`, live picture of **this** code, style, colour, rows.
  Two more rows: `useKit` (select and "Apply", link to manage kits; plan without kits: today's note) and `saveAsKit` (name and button; at the limit: `full`). `designNote` stands above "Save design". Saving returns to the code with the status `designSaved`.

## 4. Sheets of the account menu
- **Folders and tags:** two groups, each with "New folder" or "New tag" (`plus`, text button) and the names as rows of 50 px. A tap on a name, or New, turns the same sheet into a form: name, "Save", "Close"; for an
  existing one also "Delete" in `alert`, which asks `deleteLabelTitle` with `deleteHint` and "Delete" / "Keep". After each step the list shows again.
- **Download everything:** `text` (team: `teamText`), then rows with the `download` icon: `allPictures` (`/dashboard/export`; not without codes), codes CSV, JSON, scan history or the note with the plans link, and `teamHint`.
  `/dashboard#your-data` (links from help, support and the 10 rules) opens this sheet, also when the visitor is already on the page.

## 5. Behaviour that must not change
- Every server action, right, limit and address parameter. The actions may get one more `revalidatePath("/[lang]/dashboard/codes/[id]", "page")` next to each existing `revalidatePath("/[lang]/dashboard", "page")`; nothing else in them changes.
- `finishCodesPaidWithCredits` still runs when the list opens.
- Nothing here touches redirects, `modules/redirect`, workers or a code's status. ADR 0003 stays as it is.
- Billing belongs to the signed-in person, never to the chosen account. If it cannot be loaded, the codes still show.
- Texts elsewhere that send people to "My codes" and name a button there (help articles, FAQ, emails, `support`): check them in English and correct in all ten languages those that no longer match; list them in the report.

## 6. data-testid
- List: `code-card` (the `li`, with `data-slug`, `data-code-id`, `data-status`), new `code-open` (the link), `code-results`, `search-toggle`, `code-search`, `filter-folder`, `filter-tag`, `filter-client`, `filter-status`, `clear-filters`,
  new `chip-all`, `chip-folder`, `chip-archived`, `chip-filters`, `filters-sheet`, `new-code`, `new-code-sheet`, `new-one-code`, `make-account-codes` (Many codes), `buy-code-packs`, `credits-balance` with `data-balance`, `subscription-past-due`.
- Account: new `account-menu`, `account-menu-sheet`; keep `manage-subscription`, `subscription-card` (group 1, with `data-plan`, `data-status`), `account-switcher`, `switch-account`, `dashboard-team-link`, `-clients-`, `-domains-`, `-kits-`,
  `-api-link` (phone rows), `manage-labels`, `your-data-toggle`, `download-all`, `export-scans-csv`, `full-export-note`; new `sign-out`.
- Code: `code-details-<id>` (the `main` part, with the three `data-` values of the row), `compact-qr`, `download-png`, `download-svg`, `copy-short-link`, `edit-code`, `design-code`, `code-scans`, `print-sizes`, `code-destination`, `code-name`, `save-code`, `save-status`,
  `archive-code`, `transfer-code`, `code-client-toggle`, `code-address-toggle` and every id inside those forms; `open-transfer`, `cancel-transfer`; new `code-menu`, `code-status`, `code-page-status`.

## 7. Tests
- Change `openDashboardCard` and `openDashboardSearch` in `e2e/helpers.ts` to the new way, so most specs keep their steps. Every old check stays.
- `dashboard-compact.spec.ts` becomes `new-look-codes.spec.ts`, desktop and 360 px, in the manner of `new-look-team.spec.ts` (including its wait for streamed content, see `new-look-clients.spec.ts`): list, search, filters, empty, account menu, code, every
  sheet and menu, design; axe, no sideways scroll in en, de, uk, pictures attached. The checks of the old spec about downloads, file names, copying, search after a reload, editing and `#your-data` move there. The pictures of C-22 are no longer the reference.
- Also: a viewer, an editor and an owner in another account; a foreign code id gives 404; a blocked code; an archived code still says it works; `past_due` is visible without opening anything; a code of another type (contact); back from a code keeps the search; 60-character names.
- Lighthouse pages and thresholds do not change.
