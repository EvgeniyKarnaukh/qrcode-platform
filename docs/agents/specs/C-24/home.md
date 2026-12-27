# C-24 · Header, menu, footer, cookies, generator and home: exact specification

Mockups: `Home`, `HomeFirst`, `HomeMenu`, `HomeKinds`, `HomeDesktop`. Pictures: `15-home`, `18-menu-cookies`, `19-public-computer`. Rules: `README.md`. Texts: `home-texts.json`.

## 1. Header, on every page that has `SiteHeader`
- The same on all of them: the page's own links in the header go away (`children` is removed). What they led to is in the menu, in the footer or in the page itself. `legal` stays.
- **Phone:** 60 px, white, no border. Mark 34 px and brand name (link home), right a button `menu` (24 px, 44 px area, `aria-label` = `menu`).
- **From 768 px:** 72 px, max width 1080 px plus padding 60 px (32 px below 1024 px). Mark and name; right: `home.pricing`, `footer.help`, the language (globe, name, `chevron-down`), and "My codes" as a button with a border. The page you are on: 600, `ink`, `aria-current="page"`.
- **Menu on phones:** bottom sheet on `quiet` ground, white groups with radius 16, rows as in C-31: title `menu` and a close button; group 1: "My codes" `user`, value `doneUi.signIn`; group 2: pricing `tag`, value `fromPrice`; help `help`; `rules10` `shield`; language `language`.
  "Sign in" is a hint, not a state: the header must not ask the server who is signed in (these pages are prerendered).
- **It must work before JavaScript has loaded.** Use the browser's own `popover` with `popovertarget`; it closes with Escape, a tap outside and the close button, and focus returns. There is **one** set of links and **one** `LanguageSwitcher` in the page: the same element is the popover on phones and the plain navigation from 768 px.
  `languages.spec.ts` counts exactly one switcher and chooses a language before the scripts run: both must stay true. On phones the test opens the menu first.

## 2. Footer (public and account pages)
- Ground `quiet`, no border on top. Same three groups, the same links, the same `data-testid`, whatever is there when you start (another task adds one link, `footer-cancel`; keep it). Titles stay h2. Links underlined, 44 px high on phones, 36 px from 640 px. On phones two columns, "Rules and terms" below them.
- The mark with the name stands in the first column from 1024 px and not on phones. The tagline goes away. The company line, the trademark line and licences stay word for word. `languages` as today.

## 3. Cookie banner, all pages
- Phone: a white card, radius 20, 12 px from the edges, shadow `0 8px 32px rgb(11 42 59 / .24)`, padding 16 px. The new `description` (15 px) and `settings` as an underlined button in the text; under it "Accept all" and "Reject all", **equal in size, colour and order as today**. From 640 px the same card, at most 560 px wide, at the lower left.
- The title stays for screen readers (`cookie-title`). Logic, `cookie-…` test ids, clearance and the settings dialog do not change.

## 4. Generator (`free-generator.tsx`), on home and on the landing pages
Order on a phone: h1, one line `home.signup` (landing pages: their `intro`), the white box, the tortoise, downloads, rows, the offer. From 1024 px two columns, the right one 400 px: tortoise and downloads right, everything else left. Ground `aqua-soft` as today.
1. h1 38 px (58 px from 1024 px, smaller if a German word does not fit at 320 px).
2. White box, radius 20, padding 16 px: a pill (`quiet` ground, 44 px, 600 16 px, `chevron-down`) with the chosen kind; its accessible name also says `kindLegend`. A tap opens the nine kinds as chips under it; choosing one closes them and focus goes to the first field of the new form. The chips have their present test ids and `aria-pressed`. The nine names are in the HTML when closed.
   Then the form of the kind. A kind with one field shows only the field (56 px), its label for screen readers only; kinds with more fields show their labels as today. Errors and `too-long` as today.
3. Tortoise: 300 px (400 px). Without content the grey example, as today; the sentence `preview.example` for screen readers only. With content `ScanCheckNote` stands under it, as today: its warnings must stay visible.
4. "Download PNG" main, 56 px, with icon, and "SVG" white, 56 px. Disabled without a ready code, as today.
5. White group with two rows: **Design** `design`, value = name of the chosen preset (nothing if it is an own mix) → sheet with a live picture of 140 px at the top that stays visible while the rest scrolls, then all of today's style controls in today's order, "More settings" as a row that opens; **PDF and print** `print` → sheet with `PrintBar` as it is. Close at the bottom of both.
   The style panel of `/create` does not change.
6. The offer: one link to `createHref`, `ink` ground, radius 16, padding 18 px 16 px, white: `upsell.title` (600 17 px), `upsell.text`, chevron. `upsell.cta` goes if nothing uses it. Generators without the offer today keep none.

## 5. Home, below the generator
Sections with max width 760 px or 1080 px as in the mockup, padding 52 px 20 px (88 px 60 px).
1. `compare`: a real `<table>` with `freeShort` €0 and `permanentShort` `priceOnce`. Rows: `keepsWorking` yes yes; `noSignup` yes no; `editLater` no yes; `seeScans` no yes. `check` in `evergreen`, `minus` in `line-strong`, each with `yes` or `no` for screen readers. Then the main button `dashboardUi.make` to `/create`.
2. Ground `evergreen-soft`: `codex.promiseTitle` as h2 (32 px, 48 px), `onlyStops`, link `rules10` with chevron to `/codex`. **The ten rules themselves are no longer on this page**; `/codex` has them. The anchor `#promise` stays here.
3. `home.print`, four rows with the existing title and text: restaurants `restaurant` → `/qr-code-for-restaurant-menu`; packaging `box` → `/qr-code-for-packaging`; events `flag` → `/qr-code-for-events`; agencies `briefcase` → `/pricing#subs`. Two columns from 768 px. The anchor `#uses` stays.
   Then `allTypes` as a `<details>`: every link of `LandingDirectory`, plain underlined links, two columns (four). `LandingDirectory` on the landing pages does not change.
4. Questions: the three as today, then `home-all-questions` with a chevron. The anchor `#faq` stays.
- Words nothing uses any more go away in all ten languages.

## 6. Other public pages in this card
They get the header, footer and cookie banner. The landing pages also get the generator. Nothing else on them changes; if something looks broken next to the new header, fix only that and say so.

## Files
May touch: `app/_components/` (site-chrome, consent-panel, free-generator, generator/download-bar, style, language-switcher, chrome-classes), `app/[lang]/page.tsx`, the header calls of the other public pages, `globals.css`, the catalogs named in the texts, e2e. Not: `modules/`, `workers/`, `/create` and `/packs` beyond the header, server actions, `app/_lib/seo.ts`.

## Tests
Old specs keep their checks; on phones the language tests open the menu first. New `e2e/new-look-home.spec.ts`, desktop and 360 px:
- the menu opens, leads to every page and closes with Escape and a tap outside; it also opens with the scripts held back;
- every kind can be chosen with mouse and keyboard, and the downloaded PNG of a website and of a Wi-Fi code decodes to what was typed; a design chosen in the sheet is in the download; PDF and Print work from the sheet;
- an unreadable design still shows its warning on the page;
- the HTML of `/` contains the links to all landing pages, `/codex`, `/pricing`, `/faq`, `/help`;
- Accept and Reject have the same size and colour; Reject sends nothing to Google (as `consent.spec.ts`);
- 320 px in all ten languages without sideways scroll.
