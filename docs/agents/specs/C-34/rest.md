# C-36 · Support, report, questions, 10 rules, API, legal pages, not found: exact specification

Mockups: `Support`, `Report`, `ReportDone`, `Faq`, `Rules`, `RulesOpen`, `Dev`, `Terms`, `Lost` and the `…Desktop` ones. Pictures: `24` to `27`. Rules: `README.md`. Texts: `rest-texts.json`.

## 1. `/support`, max width 680 px
1. h1 `title`, `lead`.
2. Block `evergreen-soft`, radius 20, id `write`: h2 `write.title`, `write.text`, main button `write.button` = today's `SupportEmail` (`write-email`). It works without JavaScript and shows the address in the same place, as today.
3. One row `flag`: `report.title`, second line `report.text` → `/report`. The second address button (`report-email`) goes away: the form checks the link at once and starts the 24 hours. `report.button` and `report.subject` go too.
4. `self.title` (h2, 18 px) with three rows: `self.edit` `edit` → `/dashboard`; `self.export` `download` → `/dashboard#your-data`; `footer.help` `book` → `/help`.
5. `draft` and `codexNote` (link to `/codex#humanSupport`) in `muted` 15 px. **`draft` must stay visible:** it tells people that software may help.

## 2. `/report`, max width 520 px
1. h1, `lead`, then `safetyTip` on `alert-soft` ground with the icon `warning`.
2. Field `codeLabel` with `codeHelp`. The five reasons as one bordered group of native radio buttons, 56 px each; chosen: round mark and `#f2faf8`. The first is chosen at first, as today.
3. A `<details>` `form.more`, value `form.optional`: details and email with their labels and `emailHelp`. It opens by itself when a server error concerns one of the two or a value came back.
4. Main button `submit`, 56 px, full width. The error stands above it, `role="alert"`, and focus goes to the field it concerns. The hidden trap field stays.
5. Sent: `check` in the circle, `doneTitle` as h1, `doneText` or `donePaused`, the tip again, quiet button `another`. `role="status"`.

## 3. `/faq`, max width 760 px
h1 `landing.faqHeading`; `title` stays for search engines. `lead`. Three groups: h2 26 px, questions as rows. The anchors `#faq-…` stay; the buttons that led to them and the block `moreHelp` go away. At the end the row `guides` `book` → `/help` and the "Write to us" row. Questions about Link appear as today only with managed payments. Structured data does not change.

## 4. `/codex`, max width 760 px
1. h1 `page.title`, `page.lead`, then `page.summary` in 600 with `page.updated`. `eyebrow` goes away.
2. `<ol>` with ten `<details>`. Closed: number (display 600, 24 px, `evergreen`), title as h2 (600 18 px), the text in `muted`, on the right `check` for `live` (its accessible name is the status) or the label with the status word for every other status, `chevron-down`. Open: `nowLabel` with `now`, `nextLabel` with `next`. The status always comes from `CODEX_RULES`; the number of rules in place is counted, never written.
   The anchors (`#humanSupport` and the others) stay; opening one opens its rule.
3. `continuity`: h2, `lead`, a `<details>` `planSteps` with the numbered steps and `status`. **"Still to do" must not be hidden from those who read the plan:** `status` is inside, right after the steps, and rule 6 says "Partly in place" while it is not done.
4. `whyTitle`, `whyText`. The last row, look of "Write to us": `checkTitle`, second line `checkText` → `/support`. The export button goes away (it is on `/support`).
5. `rules.easyCancel.now` gets the new words: the menu has no "Manage" any more. `CODEX_UPDATED` does not change.

## 5. `/developers`
1. h1, `lead`, main button `cta` → `/pricing#subs`, link `openapi` with an arrow. From 1024 px a column of 220 px with links to the sections, sticky.
2. Sections with today's titles and texts, in this order: authentication, endpoints, limits, errors, webhooks, what the API cannot do.
3. Code: ground `ink`, radius 16, text `#e8f4f2` 14 px, header line with "cURL" or "Node.js" and a button Copy (`copy`, `copied` from the dashboard part), which copies exactly the sample. `tabindex="0"`, it scrolls inside its box, never the page. **The samples stay word for word those of `samples.ts`**; the mockup shortened them.
4. Endpoints: `basePath` with `https://lifetimeqrcode.com/api/v1`, then six `<details>`: method, path, `chevron-down`; inside the text, for `create` and `update` the sample too.
5. Errors: `errorsIntro` (`{body}` = `{ error: { code, message } }`) and a real table of status and code. The table must hold every code of `modules/api/domain/api.ts`; a unit test compares them. The old `errorsText` goes away.

## 6. Legal pages (`LegalPage`: terms, refund, privacy, dpa)
**The words do not change**, with one exception below. h1 38 px (56 px), `Updated …` in `muted`. Text 17 px, line 1.65, `ink`; h2 26 px. Links underlined.
A list of contents from the h2 with an id: on phones a `<details>` "Contents" with the number of sections, from 1024 px a sticky column of 260 px. Make it from the page's own headings, so that it can never differ; every heading has a stable id; old ids stay. A page with fewer than four headings gets no list.
Contact at the end as today with "Show our email address" as a button with a border (`legal-email`).
The exception, section 4 of the terms: "(My codes, account menu, Manage)" becomes "(My codes, account menu, your plan)". `termsVersion` does not change. **Do this only when the BACKLOG card says that the founder approved the phrase.**

## 7. Not found
Centred, max width 440 px: the mark 104 px, h1 `title`, `lead` as today, main button `home`, text link `footer.help` with chevron → `/help`.

## 8. One help article
`manage-subscription`, step 2: the new words. Nothing else in `/help` changes.

## Files
May touch: `app/[lang]/support`, `report` (not `actions.ts`), `faq`, `codex`, `developers`, `not-found.tsx`, the legal pages (ids and the one phrase), `app/_components/legal-page.tsx`, `app/_components/support-email` (look only), the catalogs named in the texts, e2e. Not: `modules/`, `app/_lib/codex.ts`, `CODEX_RULES`, `samples.ts`, `app/_lib/seo.ts`.
The report categories are also shown in `/admin`: check that it still reads well.

## Tests
- `support-email.spec.ts` keeps its checks; where it used `report-email`, it now uses `write-email`. The address is still in no page source and no script.
- New `e2e/new-look-rest.spec.ts`: a report goes through with the mouse and with the keyboard, with and without the optional part, with a wrong link and with a wrong email; without JavaScript it can be sent too. Each anchor of `/codex` and `/faq` opens or shows its place. Copy puts the exact sample on the clipboard. Every link in each contents list leads to a heading.
- The words of the four legal pages: compare the text of the server's HTML with a copy made from `main` before you start (without the contents list and the phrase named above). No other difference is allowed.
- 320 px in ten languages; axe with every row open; pictures of all pages.
