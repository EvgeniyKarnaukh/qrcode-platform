# C-35 · The 17 pages for search engines: exact specification

Mockups: `LandWifi`, `LandMenu`, `LandWifiDesktop`. Pictures: `23`, `27`. Rules: `README.md`. All 17 pages use `LandingPage`, so this is one template. **No new texts.**

These pages bring people from Google. Addresses, titles, descriptions, canonical and language links, structured data, h1, intro, steps, sections, questions and answers do not change by a single word.

1. The generator is the one of C-24, opened with the kind of the page. The Wi-Fi form gets one change: network name and password are visible; "Security" and "Hidden network" move into a `<details>` whose row says `fields.security.label` and the value now chosen (WPA, WEP or `fields.security.none`), 44 px, `muted`, `chevron-down`. "No password" hides the password field as today. This change is on `/` and `/create` too.
2. White ground, padding 52 px 20 px (88 px 60 px), two columns from 1024 px with a gap of 80 px. Left `stepsHeading` as h2 and the steps as an `<ol>` with numbers in circles of 34 px (`evergreen-soft`, display 600), text 17 px. Right the sections: h2 24 px (28 px), text `muted` 17 px. On phones the sections follow the steps.
3. The block `permanent` goes away: the dark offer under the generator says the same and leads to `/create`. `/gs1-digital-link-generator` keeps its own tool and gets no offer, as today; its fields get the measures of the new form (56 px, radius 12), nothing else.
4. `faqHeading` with the questions as rows, max width 760 px.
5. `LandingDirectory` on `quiet` ground without a border to the footer: h2 20 px `typesHeading` and `usesHeading`, plain underlined links, 44 px high, two columns (four from 1024 px). The page you are on stands among them in 600 without underline, `aria-current="page"`, and is still a link. `directoryIntro` goes away here.
6. `landing.permanent`, `breadcrumbHome`, `myCodes` and `directoryIntro` leave the catalogs if nothing uses them.

## Files
May touch: `app/_components/landing/landing-page.tsx`, `app/_components/generator/type-forms.tsx` and `gs1-generator.tsx` (look only), `messages/landing` (removing keys), e2e. Not: `slugs.ts`, page files, `app/_lib/seo.ts`, sitemap.

## Tests
- New `e2e/new-look-landing.spec.ts`: for **all 17 pages in English and three of them in all ten languages** compare with the catalog: h1, intro, every step, section, question and answer is in the HTML from the server; all 17 links are there; title, description, canonical and structured data equal what `main` serves today (keep the expected values in the test).
- Each page opens its kind, and the downloaded PNG decodes to what was typed (one page per kind). Wi-Fi: with the row closed the code says WPA; WEP, no password and a hidden network are in the code after choosing them.
- The page `/url-qr-code-generator` stays at Lighthouse 0.95 or higher. 320 px in ten languages; axe with every row open.
