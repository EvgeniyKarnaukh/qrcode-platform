# C-22 · Compact "My codes": exact specification

The founder approved this look on 24 December 2026 and asked for it to be built **exactly**.

- `mockup.html`: clickable mockup. Open it in a browser at 393 px and 360 px width. Everything inside
  `#phone` is the page; the dark bar above and the icon list below are not part of it.
- `screens/`: every state at 393 px and 360 px.
- `docs/design/compact-style.md`: the general rules (levels of actions, icons, rows). Read it first.

**What wins:** for look, sizes, order and English words, the mockup. For behaviour, permissions and
states the mockup does not show, this text. The mockup uses sample data and simplified markup: do not
copy its HTML or its script, build it from the existing React components. If the two contradict each
other, follow this text and write it under "Questions for Claude".

## 1. Page order on a phone

1. Site header and "My codes" heading: unchanged. The account switcher (several accounts) stays where
   it is today.
2. Section links (Team, Clients, Own domain, Brand kits, API keys and webhooks): unchanged.
3. Plan block.
4. Credits bar.
5. "Signed in as …".
6. One card with two rows: "Search and filters" and "Manage folders and tags".
7. "Matching codes: N" on the left, "Download all" on the right, one line.
8. Open transfers, when there are any (as today).
9. The codes. Then the "Archived (N), still working" group, as today, with the same new cards inside.
10. "Your data" as one closed row.

On a computer the order is the same.

## 2. Plan block (`subscription-card.tsx`)

- Line 1: plan name (semibold), status dot and status word; on the right the quiet link "Manage" with a
  right chevron. Line 2, muted: "Yearly, next renewal December 23, 2027".
- The title "Subscription" stays for screen readers (`sr-only` h2); it is not visible.
- Line 2 is one catalog string per case, chosen by the existing `subscriptionDateKey`; no glued text:
  `renews` "{period}, next renewal {date}", `ends` "{period}, ends on {date}", `periodEnd` "{period},
  billing period ends {date}". Without a date show only the period.
- Dot and status word are `evergreen` for `active` and `trialing`, and `alert` for every other status.
- `past_due`: the existing warning stays visible under line 2. The error of the billing portal too.
- "Manage" is the existing form with `manageSubscription`, a submit button that looks like a quiet link,
  `aria-label` = existing text "Manage subscription". While pending it shows the existing "Opening…"
  text. Keep `data-testid="manage-subscription"`, `subscription-card`, `subscription-past-due`.
- Do not bring back any text about cancelling here (founder, C-21).

## 3. Credits bar (`credits-bar.tsx`)

- As today, but "Make codes" is a main button with the `plus` icon.
- "Download all as ZIP" moves out of this file to the line above the codes.
- Owner with 0 credits: the link to packs stays under this place as a quiet link with a right chevron.

## 4. Search and folders (`organization.tsx`)

- Two rows in one card. Row 1 "Search and filters" (`search` icon), row 2 "Manage folders and tags"
  (`folder` icon). Without permission to edit, only row 1 is there.
- Below 640 px row 1 is closed at first. It is **open at first when a filter is active** (from the URL),
  so nobody wonders why codes are missing. Typing or choosing a filter must not close it.
- From 640 px the search fields are always visible, as today, and row 1 has no chevron.
- Fields, debounce, URL parameters and the client filter do not change. "Clear filters" becomes the
  quiet link "Clear" with the `close` icon.
- Inside row 2 "Create folder" and "Create tag" are bordered buttons with `plus`. Rename and Delete stay.

## 5. Line above the codes

- Left: the existing "Matching codes: N" (`code-results`, keep `role="status"` and `data-count`).
- Right: quiet link "Download all" with the `download` icon, followed by `<span class="sr-only"> (ZIP)</span>`.
  Same address as today; it still downloads every code of the account, whatever the filter. Hidden when
  the account has no codes.

## 6. One code, closed (`code-card.tsx`)

Below 640 px every card is closed when the page opens, also when there is only one code.

- Left: QR thumbnail 56 px with a thin `line` border, hidden from screen readers.
- Middle, three lines: name (or slug), semibold; destination without `https://` and without a trailing
  slash, muted, one line with an ellipsis; status dot, status word, " · ", "128 scans".
  For a code that is not a link, line 2 is the existing "Contact card: …" summary.
- Right: chevron. **No download button on a closed card** (founder's explicit request).
- Working codes have an `evergreen` dot and muted text. Blocked, refunded and disputed codes have an
  `alert` dot and `alert` text. A long status such as "Archived, still working" may wrap.
- With counting off, "Counting off" stands in place of the scan count.
- The whole row opens the card: `<h2><button aria-expanded aria-controls>` with the name inside, and the
  button's tap area covers the row. Several cards can be open at once. Height about 90 px.
- Closing a card keeps what was typed in it. After saving, the card stays open.

## 7. One code, open

From top to bottom, as in `393-3-code-open.png`:

1. The same three lines, now without the thumbnail, chevron turned up.
2. The QR picture, centred, `min(100%, 300px)` wide, in the customer's own style (logo, frame, colours).
3. "Download PNG" (main button, `download` icon, takes the free width) and the quiet link "SVG" with the
   `download` icon on the same line.
4. "Opens" with the full destination, wrapping anywhere.
5. "Short link" shown without `https://`, and on the right the icon-only copy button. It copies the full
   address with `https://`. After a tap the icon's place says "Copied" for two seconds, also in a polite
   live region. If the browser refuses, show the text from the table below.
6. Quiet links "Edit link" (`edit`; "Edit content" for codes that are not links) and "Design" (`design`).
   They open the same two forms as today in place of this line; their fields and logic do not change.
   In the edit form "Save" is the main button with the `save` icon and "Close" is a quiet link with `close`.
7. Rows, each with a `line` border above, edge to edge:
   - **Scans**: a link to the stats page, "128 in 30 days" muted on the right, right chevron. With counting
     off: "Counting off".
   - **PDF and print**: print size, then the quiet links "PDF" and "Print" side by side, then the existing
     note about formats.
   - **Folder and tags**: the folder name or "No folder" on the right. Inside: current tags, then the
     existing form with "Save" (`save` icon, bordered). If the account has no folders or tags yet, show
     the current values only, as today.
   - **Client**: only when shown today; the client's name on the right; inside, the existing form.
   - **Address in the QR code**: only when shown today; inside, the select, the existing help text and "Save".
   - **Transfer to someone**: only when shown today; the existing text and form, bordered button with `send`.
   - **Archive** or **Move back to active**: a plain row that acts at once, `archive` icon, no chevron.

Permissions stay exactly as they are: somebody who cannot edit sees no "Edit link", "Design", "Archive",
no forms and no transfer, but can open the card, read it and download.

## 8. Your data (`your-data.tsx`)

- One closed row "Your data" (`download` icon) at **every** width. Inside: the text, then three quiet
  links under each other with the `download` icon: "Codes, CSV", "Codes and orders, JSON",
  "Scan history, CSV"; then "CSV opens in Excel or Google Sheets."
- Team members have no orders in their export: for them the second link is "Codes, JSON", and the title
  and text for teams stay.
- Without the plan feature the existing note with "See plans" stays inside in place of the third link.
- **`/dashboard#your-data` is linked from /codex, /support and the help center.** Opening that address
  must open the row and scroll to it, also when the person is already on the page. Keep `id="your-data"`.

## 9. Computer (640 px and wider)

- Cards are always open and have no chevron and no closed state; search is always open. Use one markup and
  CSS (`max-sm:hidden` on the closed part), not two copies of the forms.
- The card keeps two columns: on the left the QR (180 px) with "Download PNG" and "SVG" under it, on the
  right everything else, with the same icons, quiet links and rows as on the phone.
- There is no thumbnail.

## 10. Texts

New texts go to the existing catalogs in all 10 languages. Use these translations. Where a cell is not
listed, translate it yourself with `docs/i18n/glossary.md`. All other texts already exist: reuse them.

| en | de | fr | es | it |
| --- | --- | --- | --- | --- |
| Manage | Verwalten | Gérer | Gestionar | Gestisci |
| Download all | Alle herunterladen | Tout télécharger | Descargar todo | Scarica tutto |
| Clear | Zurücksetzen | Effacer | Borrar | Cancella |
| Search and filters | Suche und Filter | Recherche et filtres | Búsqueda y filtros | Ricerca e filtri |
| Edit link | Link ändern (exists) | Modifier le lien (exists) | Cambiar enlace (exists) | Cambia link (exists) |
| Design | Design | Design | Diseño | Design |
| PDF and print | PDF und Druck | PDF et impression | PDF e impresión | PDF e stampa |
| Folder and tags | Ordner und Tags | Dossier et étiquettes | Carpeta y etiquetas | Cartella e tag |
| Copy short link | Kurzlink kopieren | Copier le lien court | Copiar enlace corto | Copia link breve |
| Copied | Kopiert | Copié | Copiado | Copiato |
| Codes, CSV | Codes, CSV | Codes, CSV | Códigos, CSV | Codici, CSV |
| Codes, JSON | Codes, JSON | Codes, JSON | Códigos, JSON | Codici, JSON |
| Codes and orders, JSON | Codes und Bestellungen, JSON | Codes et commandes, JSON | Códigos y pedidos, JSON | Codici e ordini, JSON |
| Scan history, CSV | Scan-Verlauf, CSV | Historique des scans, CSV | Historial de escaneos, CSV | Cronologia delle scansioni, CSV |
| {period}, next renewal {date} | {period}, nächste Verlängerung {date} | {period}, prochain renouvellement {date} | {period}, próxima renovación {date} | {period}, prossimo rinnovo {date} |

| en | pt | nl | pl | uk | tr |
| --- | --- | --- | --- | --- | --- |
| Manage | Gerir | Beheren | Zarządzaj | Керувати | Yönetin |
| Download all | Descarregar tudo | Alles downloaden | Pobierz wszystko | Завантажити все | Tümünü indir |
| Clear | Limpar | Wissen | Wyczyść | Скинути | Temizle |
| Search and filters | Pesquisa e filtros | Zoeken en filteren | Wyszukiwanie i filtry | Пошук і фільтри | Arama ve filtreler |
| Edit link | Alterar link (exists) | Link wijzigen (exists) | Zmień link (exists) | Змінити посилання (exists) | Bağlantıyı değiştir (exists) |
| Design | Design | Ontwerp | Wygląd | Вигляд | Tasarım |
| PDF and print | PDF e impressão | PDF en afdrukken | PDF i druk | PDF і друк | PDF ve baskı |
| Folder and tags | Pasta e etiquetas | Map en tags | Folder i tagi | Папка й теги | Klasör ve etiketler |
| Copy short link | Copiar link curto | Korte link kopiëren | Kopiuj krótki link | Копіювати коротке посилання | Kısa bağlantıyı kopyala |
| Copied | Copiado | Gekopieerd | Skopiowano | Скопійовано | Kopyalandı |
| Codes, CSV | Códigos, CSV | Codes, CSV | Kody, CSV | Коди, CSV | Kodlar, CSV |
| Codes, JSON | Códigos, JSON | Codes, JSON | Kody, JSON | Коди, JSON | Kodlar, JSON |
| Codes and orders, JSON | Códigos e encomendas, JSON | Codes en bestellingen, JSON | Kody i zamówienia, JSON | Коди й замовлення, JSON | Kodlar ve siparişler, JSON |
| Scan history, CSV | Histórico de leituras, CSV | Scangeschiedenis, CSV | Historia skanów, CSV | Історія сканувань, CSV | Tarama geçmişi, CSV |
| {period}, next renewal {date} | {period}, próxima renovação {date} | {period}, volgende verlenging {date} | {period}, następne odnowienie {date} | {period}, наступне поновлення {date} | {period}, sonraki yenileme {date} |

- "128 scans" and "128 in 30 days" are new strings next to `cardScans`; keep every plural form of the language.
- Copy refused: "Could not copy. Select the link and copy it yourself."
- Quiet links whose word is shorter than before get the old full text as `aria-label` ("Manage
  subscription", "Clear filters", "Change design").
- **Other texts name these buttons, and must name them as they now look, in all 10 languages:** the
  `help` articles (at least `edit-destination`, `edit-content`, `style-qr-code`, download, print, find,
  organize, export and manage-subscription), the `faq` answer about changing a link, and
  `codex.rules.easyCancel.now`. Search every catalog for the old labels. Help steps must also say where a
  thing now is ("open the code, then choose Edit link"). `easyCancel.now` must still say that you cancel
  in two clicks and where: "In My codes, "Manage" next to your plan opens the billing page …".
- The button in emails keeps "Manage subscription": there is no plan block around it.

## 11. Do not change

- Server actions, queries, permissions, redirects, payments, modules, workers, migrations.
- How `CodePicture`, `PrintBar` and `DownloadBar` look on `/`, `/create/done` and the landing pages. If a
  shared component needs a new look, add a prop with the old look as default.
- Existing `data-testid` values: all stay on the elements that do the same job.

## 12. How it is checked

1. New `e2e/dashboard-compact.spec.ts`, both projects. On the phone at 360 px:
   - with several codes, every card is closed, no download button is visible, and a closed card is at most
     110 px high for a normal one-line status;
   - tap and keyboard (Enter, Space) open and close a card; `aria-expanded` follows; two can be open;
   - an open card shows a QR at least 270 px wide and PNG and SVG download;
   - copy puts the full `https://` address on the clipboard;
   - search is closed, opens, filters, stays open, and is open after loading an address with a filter;
   - saving a new link keeps the card open and shows the saved message;
   - `/dashboard#your-data` opens the row;
   - a viewer without edit rights sees no edit, design, archive or transfer;
   - `document.documentElement.scrollWidth` is not wider than the screen, also in German and Ukrainian.
   On the computer: cards and search are open without a tap.
2. Existing e2e specs keep their meaning. They may only gain the step that opens a card or the search row
   on the phone; put it in one helper in `e2e/helpers.ts`. Do not remove a check.
3. `e2e/accessibility.spec.ts` also audits the dashboard with a card, search and "Your data" open.
4. Screenshots in the PR and the report at 393, 360 and 1280 px, English, in the same states as `screens/`,
   plus German and Ukrainian at 360 px closed and open. Put yours next to ours and list **every** difference
   you see, with the reason. "Looks similar" is not enough.
5. `pnpm check` and `pnpm build` pass.
