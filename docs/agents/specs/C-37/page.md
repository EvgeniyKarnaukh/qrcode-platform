# C-38 · The page a scan opens

Screens: `screens/1-after-scan.png`, the first two phones. Mockup entries: `cafe`, `garden`. Texts: `texts/page.json`, namespace `page`. This card has no form, no booking and no editor yet; it makes the data and the public page, and
leaves the places for them. There is no way for a customer to make a page until C-39, so nothing half-ready is visible.

## 1. Data
Migration `…_code_pages.sql`:
- `codes.content_type` accepts `page` as well (replace the check constraint; the old values stay).
- `code_pages`: `code_id uuid primary key references codes on delete cascade`, `content jsonb not null` (at most 16 KB), `updated_at`, `updated_by uuid references auth.users on delete set null`.
- `page_settings`: `code_id uuid primary key references codes on delete cascade`, `account_id uuid not null references auth.users on delete cascade`, `form jsonb`, `booking jsonb`, `updated_at`. Used from C-40 on; see README, section 3.

`modules/pages/domain/content.ts`, pure: the type, `parsePage(raw)` which **never throws** and turns anything unknown into a default, and `validatePage(input)` for saving, which returns one issue code per field.

| Field | Rule |
| --- | --- |
| `v` | 1 |
| `cover` | `{ kind: "art", id }` with id from `art/`, or `{ kind: "photo", file }` (C-39). Default `plain` |
| `color` | one of the eight below. Default `teal` |
| `logo` | `{ kind: "letter" }` (first letter of the name) or `{ kind: "file", file }` (C-39) |
| `name` | required, 60 characters |
| `text` | 200 characters, under the name |
| `button` | `null` or `{ label (30), url }`; the big button |
| `note` | 600 characters, plain text at the end |
| `phone`, `email`, `address` | optional; phone and email checked with the builders of `qr-render`, address 200 characters |
| `hours` | `null` or `{ timeZone, days: { mon…sun: [{ from, to }] } }`; up to two spans a day, `HH:MM`, `to` after `from`, or past midnight if earlier |
| `show` | `{ contact, hours, form, booking }`, booleans: the switches. Switching off keeps what was typed |

Colours as main and tint, all checked for contrast (white on main at least 4.5, `ink` on tint at least 7; keep a unit test):
terracotta `#a8431f` `#fdebe2` · green `#24693f` `#e4f2e0` · violet `#5b3f86` `#f0eaf8` · teal `#0b6b66` `#ddf3ef` · blue `#1b5fa8` `#e4eefb` · rose `#a52a55` `#fbe6ee` · ochre `#7a5200` `#fbf0d6` · slate `#33475b` `#e8edf2`.

Drawings: the nine files in `art/`: `cafe`, `garden`, `salon`, `shop`, `workshop`, `wellness`, `event`, `office`, `plain`. Put them into the module as strings, unchanged. Each has the colour that suits it, used when the owner picks a drawing before a colour: cafe terracotta, garden green, salon violet,
shop teal, workshop slate, wellness green, event blue, office blue, plain teal.

**The founder will probably replace some or all drawings later** (28 Dec), so exchanging one must be a change of one file:
- One file per drawing in `modules/pages/domain/art/`, plus one list with id, suggested colour and `offered: true|false`. Renderer, preview and editor read only this list; nothing else knows a drawing's content or how many there are.
- A page saves **only the id**, never the SVG. A new picture under the same id therefore shows on every page that uses it at the next scan, without a migration.
- An id is never deleted or used for another subject. A drawing we no longer want gets `offered: false`: it leaves the picker, and pages that have it keep it.
- Every file: `viewBox="0 0 362 190"`, its own fixed colours, no `id` or `class` (two drawings can stand on one screen), no scripts, no links, no outside files, at most 12 KB. A unit test checks this for every entry of the list, so a wrong new file is caught at once.
- Tests never compare a drawing's content; they use the id (`data-art="garden"` on the cover).

## 2. `/qr/[slug]`
- New branch for `contentType === "page"` **before** `hostedContentFor`, which knows nothing of pages. Loads the page and what the owner's plan allows side by side, each with the 1.5 s limit that `showsOurName` has.
- Slug, status, blocked, own domain (ADR 0015), scan counting, `Cache-Control: no-store`, `noindex`: exactly as for other hosted pages.
- `codes.destination` is not used for a page. If a link stands there (a link code that became a page), it stays, so the owner can go back.

## 3. The page (`modules/pages/domain/render.ts`, pure)
`renderPage({ content, messages, lang, slug, now, origin, branded, form, booking })` returns the HTML document and the script hash. Same measures as the mockup:
- Cover 190 px high over the full width (128 px when a form follows), `preserveAspectRatio` as in the files. Logo 68 px, radius 20, white 4 px edge, overlapping the cover by 34 px. Content padding 20 px, gap 16 px. From 640 px the page is a white column of 480 px on the tint, radius 24, cover on top.
- Order: logo, h1 (29 px, 700), text (`muted`), main button (52 px, main colour, icon `link`), two quiet buttons Call and Email or Map side by side (three: Call and Map in the first line, Email below), hours, note, foot.
- **Hours:** first line in 600: `openUntil`, `opensAt`, `opensOn` or `closed`, worked out on the server in the owner's time zone; second lines group equal days ("Mon to Fri 8:00 to 17:00"). Weekday names and times from `Intl` in the visitor's language.
- **Map:** `https://www.google.com/maps/search/?api=1&query=<address>`. **Call:** `tel:`. **Email:** `mailto:`.
- Foot: `report` (link as today) and, when branded, `madeWith` linking to the home page.
- Words of ours in the visitor's language, words of the owner as typed.
- Type: system fonts, headings 700 with -0.02em. This differs from the mockup on purpose: no font files, so the page is there at once. Whole page under 40 KB without a photo.
- Main link and logo: `rel="nofollow noopener"`, same tab.
- CSP as in `hosted.ts`, but `img-src`, `connect-src` and `form-action` allow our own site address and nothing else. No script at all while the page has no form.
- Landmarks, one h1, drawing `aria-hidden`, a photo has empty `alt`, everything at least 44 px, focus ring in the main colour, works at 200% text size, `prefers-reduced-motion` (there is no motion anyway).

## 4. Safety
- `listPageLinks` for the daily recheck in `modules/safety/server/recheck.ts`: main button links of working pages are checked like links of codes; a flagged page is paused the same way.
- `/admin/codes/[id]` shows for a page: name, text, note, button address, phone, email, address, colour and drawing or photo. `submitReport` checks the button link of a page at once, as it does for link codes.
- `sitemap`, robots and search engines never see pages (`noindex`, as today).

## 5. Everything else that lists codes
The list, search, exports (CSV, JSON), API (`type: "page"`, read only; PATCH of its destination answers as for other hosted types), client report, receipts and emails must show a page code by its name and the word `kind` from the texts, never an empty cell or raw JSON. `kind` also goes into the lists of code types that the interface has. Search the code for `contentType` and
`HOSTED_TYPES` and go through every place; list them in the report.

## Files
May touch: `modules/pages/**` (new), `modules/redirect/domain/record.ts` (one word in `CONTENT_TYPES`), `modules/codes`, `modules/safety/server`, `modules/portability`, `modules/api`, `modules/entitlements` (three features), `modules/workspaces/domain/roles.ts` (two permissions), `app/qr/[slug]/**`, `app/[lang]/admin/codes/**`, places named in section 5, `messages/page/**`, one migration, e2e, ADR 0018.
Must not touch: `resolve.ts`, `workers/redirect/src`, both ADR 0003 tests, other kinds of hosted pages (their output stays the same byte for byte: keep a test).

## Tests
- Unit: `parsePage` with rubbish, missing and future fields; `validatePage` for every limit; the renderer escapes `<script>`, quotes and `javascript:`; hours: before, in, between and after spans, past midnight, closed day, a time zone that is not ours, the night the clock changes.
- `resolveRedirect` with a `page` record gives `content` for active and archived. A new test, next to the old ones.
- e2e: page codes put straight into the database (café and garden as in the mockup, one with nothing filled in, one without a row). Status 200 and the right words in en, de, uk; blocked gives 410 as today; after the owner's account is deleted the page still opens; on a customer's own domain it opens; pictures at 360, 393 and 1280 px next to `screens/1`.
