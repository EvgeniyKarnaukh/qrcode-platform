# C-46 to C-48: one clear choice of what a code opens

Asked for by the founder on 1 January 2027: the page editor holds everything in one place and there are too many settings. He wants clear groups: link, contact form,
booking, announcement, payment page. He approved the second mockup the same day ("yes, I like it this way"). His next question was "will it all work?", so this order is judged
by the behaviour in section 7, not by the look alone.

| Card | Result |
| --- | --- |
| C-46 | Data, saving, the scanned page, payment links, the end date. Nothing new is visible in the account |
| C-47 | The five tiles on the code's page and the four settings screens; replaces the present editor |
| C-48 | Help, prices, search pages and `/create` use the new words |

One card, one session, one PR, in this order.

**Pictures:** `screens/1-phone.png` (choose, set up, saved), `screens/2-computer.png`, `screens/3-settings.png` (all four settings). `mockup.html` is clickable: open it in a browser.
Its Russian captions are for the founder. Names and addresses in it are invented. Do not copy its markup or script.
**What wins:** look, sizes, order: the mockup, except for section 6. Behaviour: this file. Words: `texts/purpose.json` (ten languages). `AGENTS.md` and the rules in `../C-37/README.md`, section 4, stay in force.

## 1. The idea

A code opens **one of five things**: Link, Form, Booking, News, Payment. The owner sees all five on the code's page, the present one is marked. A tap opens only the settings of that one.
Form, Booking, News and Payment are **one page with a purpose**, not four pages: same record, same renderer, same name, picture and colour.

Decided by the founder: link, news and payment come with every permanent code; form and booking stay in Business and Agency. When a plan ends the page stays (ADR 0003), only form and booking disappear.

## 2. Data (C-46)

`PageContent` stays `v: 1`. New optional fields; `parsePage` must accept every row that exists today:

- `purpose?: "form" | "book" | "news" | "pay"`. **Absent = a page from before this order. It is rendered byte for byte as today**, until the owner saves it in the new screens. No migration rewrites existing pages.
- `purposes?: { form?, book?, news?, pay? }`, each with what belongs only to it: `title` (60), `show` (`contact`, `hours`, `note`, and `form` only for `book`); `news` also `text` (600), `button` (label, url), `until` (`{ date: "YYYY-MM-DD", timeZone }`); `pay` also `amount` (20, free text).
- Shared as today: `name`, `text`, `cover`, `color`, `logo`, `phone`, `email`, `address`, `hours`, `note`.

**The payment link is private to the account that set it**: new column `page_settings.payment jsonb` (`{ url }`), never in `code_pages`. It counts only while `page_settings.account_id` equals the code's present owner. Otherwise a code that is handed over
would keep collecting money for the old owner. The three functions that replace the row for a new account must clear `payment` too (`save_page_with_form`, `save_page_with_booking`, and the new one).

**The form and booking keep their rows** in `page_settings`. Their `enabled` is now a result of the purpose, written in the same transaction: form on = purpose `form`, or `book` with `show.form`; booking on = purpose `book`. So `submit_page_request`, `hold_page_booking`, `publicForm` and `publicBooking` stay as they are,
and a page that shows no form accepts no request. Everything else in those rows is kept when they are switched off. Switching **off** never needs a plan; switching on does.

### Which purpose does an old page have?
Pure function `currentPurpose(content, form, booking)`, for the account only: the saved purpose; else booking on: `book` (with `show.form` if the form is on too); else form on: `form`; else `news`.
`toPurpose(content, form, booking, purpose)` prepares the settings screen of an old page **without losing anything**: `title` = empty, `show` from the present switches, for `news` the present `button`. An old page whose main button is filled and whose purpose is `form` or `book` keeps that button: field `show.button`, and the settings then have one more row with the present "Main button" sheet. Pages without one never see that row.

## 3. Saving and switching (C-46)

New migration, new function `save_code_purpose(account, user, code, version, content, form, booking, payment)`, service role only, in one transaction:
locks the code; owner, status `active` or `archived`, type `url` or `page`; the same version and picture checks as `save_code_page`; writes page, settings and, for a link code, `content_type = 'page'`. `destination` is never touched: the link stays kept.
Second function `switch_code_purpose(account, user, code, purpose)` for "Undo": changes only the purpose and the two `enabled`, nothing else. Back to the link uses the present `saveCode`.

- The call lives in `modules/codes` and runs `syncEdge` after success, like `switchOwnedCodeToPage`.
- **Until this transaction commits a scan opens the old thing.** Opening a settings screen writes nothing. That replaces today's `makePage`, which switches at once.
- Checks before saving: `validatePage`; every link through `screenDestination` (button, booking link, payment link, and the kept link if an end date is set); entitlement for form and booking. Calendar checks as in `savePage`. A purpose is complete only with: form: a valid address for requests; book: a booking link or a working calendar; news: a title or a text; pay: what it is for and the link.
- All four together as one server action `savePurpose` with the same result type as `savePage`.

## 4. The scanned page (C-46)

One `renderPage`, no second template. With a purpose, from top to bottom: picture, logo, `h1` = title (empty: the name), under it the name and `text` as a muted line (title empty: `text` only), the main part, the switched-on extras, footer.

- **form:** the present form directly under the heading, then contact buttons, hours, note.
- **book:** the present booking button. With `show.form`: `<details>` with the summary `page.noTime` that looks like a quiet button and contains the present form. No script is needed. If booking cannot be shown (plan, broken calendar), the form stands open, as today; if neither can be shown: name, contact, hours.
- **news:** title, text with the owner's line breaks, button.
- **pay:** `h1` = what it is for, the amount large if given, button `page.pay` with a lock, under it `page.payOn` with the **real host of the link**, worked out by us and never typed by the owner. `rel="nofollow noopener"`. The report link in the footer is always there. Without a valid link (handed over, no longer allowed): name, text and contact, never an empty page.
- We take no money, see no payment and never say "paid". No logos of payment companies, no amount in the link.

### Which payment links
Pure function `paymentLink(url)` in `modules/pages/domain`, one table of provider name, host, path. HTTPS, exact host, no user name, no port, no look-alikes (`buy.stripe.com.example.org`, punycode).

| Name | Allowed | Source |
| --- | --- | --- |
| Stripe | `buy.stripe.com/…` | [Stripe docs](https://docs.stripe.com/payment-links/customize) |
| PayPal | `www.paypal.com/ncp/payment/…`, `www.paypal.com/paypalme/…`, `paypal.me/…` | [PayPal FAQ](https://developer.paypal.com/payment-links-buttons/faq), [PayPal.Me](https://www.paypal.com/paypalme/pages/faqs) |

`{providers}` in the texts is filled **from this table**, so the screen never promises more than works. Revolut and SumUp are wanted (the mockup names them), but I found no official page that shows the address of their links. Leave them out; Claude adds a line each once the founder has sent a real link.
Stripe links on the owner's own domain are refused on purpose: we cannot tell them from a fraud.

### The end date of news
- The last day counts in full, in the page's time zone. Pure function `newsEnded(until, now)`.
- `app/qr/[slug]/route.ts`: purpose `news`, ended, and the code has a kept link that passes the same `http(s)` check as `resolveRedirect`: answer 302 to it, `no-store`. No link: the page stays. The Worker has already counted this scan: do not count again. `resolve.ts`, the Worker and the KV record **do not change**, and no nightly job is needed.
- The page could not be read in time: the plain page, as today. Never 404 or 410.

### Safety around it
`listPageLinks` (daily Google check) also returns the news button, the payment link, and the kept link of a page that has an end date. Links of purposes that are not open now are checked too: a switch must not bring back a bad link. `/report`, the admin's code page and `admin/actions.ts` show and judge the link that the page really opens. Payment links appear in no log.

## 5. The account (C-47)

### The code's page
Replaces the two rows of C-45 for the same codes and people (`switchable`); everyone else keeps the "Opens" row.
- Question `kind.question`, under it five tiles, always in the order link, form, book, news, pay: 3 + 2 below 860 px, 5 in a row above. Icon and `tile.*`. The open one: `aqua-soft`, a border, `aria-pressed="true"`. Words may wrap, no tile gets a scrollbar; check de, nl, pl, uk and tr at 320 px.
- Under them the box with `choose.now`, one line that says what (the link; `summary.form`; `myCalendar` or the booking link; `summary.news` or the title; what the payment is for and the amount) and **one** button "Edit". There is no button "Change": the founder found it unclear.
- News that has ended and opens the link: the tile Link is marked, the line says `ended`. "Edit" then edits the link; the News tile opens the news with its date.
- Tap on another tile: its settings. Tap on the marked tile: the same as "Edit". **Nothing is saved by a tap.**
- Without the plan, Form and Booking can be seen and tapped. They lead to a short screen: title, `planText`, "See prices" to `/pricing`, and back. An account that has switched on no connections or forms at all (flags off) sees no such tile: a missing feature is not shown.
- **Link** has no screen of its own: the present sheet with the link, its name and "Save"; when a page is open the button says `saveSwitch` and the line `stillOpens` stands above.

### The settings, `/dashboard/codes/[id]/page?purpose=form|book|news|pay`
- The present route and rights. Now also for a link code: it starts from the kept page or an empty one. Without the parameter (old links in emails): `currentPurpose`.
- Order as in `screens/3-settings.png`: title, `hint.*`, `stillOpens` only if another thing is open now, the fields of this purpose, `also` with the extras as switches, at the end name, picture and colour (`shared`). Fields of the purpose stand **open on the page**; the extras, and name and picture, open the present sheets. Reuse the sheets, `ArtPicker`, `Toggle`, `PagePreview`; no second copy.
- Turning on an extra that is still empty opens its sheet. An extra that is on but empty shows `row.empty`.
- Phone: "View" and the main button fixed at the bottom. From 860 px: live preview on the right. The preview is `renderPage`, as today.
- The button: `save`, or `saveSwitch` if something else is open now. An error opens the field, and everything typed stays.
- After saving: back to the code's page. After a switch the message `switched` with `undo`. Undo calls `switch_code_purpose`, or `saveCode` with the kept link, and then says `undone`. The message disappears with the next page load. It undoes the switch, not the typed text.
- News without a kept link: no date field, but the sentence `untilNoLink`.
- A page sold on `/create` (name, text, picture) opens as `news`.

## 6. Where the mockup and the site differ, on purpose

1. **Booking by calendar** shows a button; days and times are on the next screen (`/api/pages/<slug>/book`), as built in C-43. The mockup draws the times on the first screen. Keep C-43.
2. "My calendar" appears only when a calendar provider is set up and allowed for this account. Until then only the booking link is offered, without the choice.
3. Payment names only the providers in the table.
4. "Link" is a sheet.

## 7. Will it all work? These checks decide

Unit: `parsePage` with real old rows; `currentPurpose` and `toPurpose` lose nothing; `paymentLink` with look-alike hosts, user names, ports, `http`; `newsEnded` at midnight, over a clock change, Dublin and New York.

e2e for C-46 (through the action or the database where there is no screen yet):
1. **Every page saved before this order looks the same**: HTML of old rows (plain, with button, with form, with booking, with both) is equal before and after.
2. A printed code keeps its slug and picture through Link, Form, Booking, News, Payment and back; each scan opens the right thing at once; nothing typed earlier is lost.
3. Until saving, the scan opens the old thing. A failed save changes nothing.
4. The plan ends: form and booking disappear, the page opens, no 404 or 410. News and payment do not change.
5. A code handed to another account: no payment button, no form, no booking; the new owner sets their own, and the old link never comes back.
6. News ends: the next scan opens the link, counted once. Without a link the page stays.
7. After a switch to News an old open form page cannot send a request, and a visitor can still cancel a visit booked earlier.
8. A bad link in any field is refused; the daily check pauses a code whose payment link Google flags; refunded and blocked codes stay off.
9. Two people edit at once: the later one gets `changedElsewhere`, also when the other one switched.

e2e for C-47: the whole way for each tile at 360 and 1280 px, with the keyboard, with axe; Undo after each switch; €29 code without a plan; viewer; Wi-Fi code; ended news; old pages of all five kinds opened in the new screen and saved without a change look the same to a visitor apart from the order of the parts. Pictures of every state.

Claude compares the screens with the mockup, applies the migration to staging **before** the merge, and after C-47 tries all five on the live site with a real phone scan.

## 8. Files

**C-46** may touch: `modules/pages/**`, `modules/codes/server/repository.ts` (the new switch), `app/qr/[slug]/route.ts`, `app/[lang]/dashboard/codes/[id]/page-actions.ts`, `modules/safety/server/{recheck,reports}.ts`, `app/[lang]/admin/actions.ts`, `app/[lang]/admin/codes/[id]/page.tsx`, `messages/page/**` (the block `page` of the texts), one migration, ADR 0018 (new section), e2e. The present editor must keep working on top of it.
**C-47** may touch: `app/[lang]/dashboard/codes/[id]/**`, `app/_components/account/**`, `messages/page-editor/**` (new block `purpose`; delete `choose.page`, `choose.pageHint` and `switch` when unused), `scripts/e2e-scope.mjs`, e2e.
**C-48** may touch: `messages/{help,landing,pricing,connections}/**`, `messages/page-editor/**` (only `kind`), `app/[lang]/create/**` (words only), e2e. It corrects every sentence that names "Landing page", "Book button" or "turn on" as a place in the account, adds one help article on payment (we never hold the money; which providers), and a row "Payment page" to the comparison of plans. The texts are in `texts/words.json`; how to use them: section 10. So C-48 may also touch `messages/seo/**`, `app/[lang]/help/articles.ts` and the list `pageGuides` in `app/[lang]/help/[slug]/page.tsx`.
Nobody touches: `modules/redirect/**`, `workers/**`, `modules/billing/**`, prices, amounts, the checkout.

## 9. Not in this order
Five tiles on `/create`, payment inside our page, confirmation of payment, coupons, a start date for news.

## 10. Words for C-48
`texts/words.json`: language, then catalog (`messages/<catalog>/<language>.ts`), then the path of the string inside it. A path that exists is replaced, a path that does not exist is new. Copy the strings as they are, all ten languages. Everything not in the file stays.

- **New article** `payment-page`: slug in `messages/help`, group `gettingStarted` after `page-photo`, action `/dashboard`, `pageGuides`, `messages/seo`, and the required list in `e2e/links.spec.ts`.
- **Prices:** payment comes with every permanent code, so the new line stands in the list of the one-time codes (`packs.included`, second place), not among the extras of Business and Agency. That list is also the product description in `app/_lib/seo.ts`; this is wanted.
- **`/create`:** the choice keeps its name "Landing page" (the founder's word); only the hint changes. So every sentence "choose “Landing page”" about `/create` stays true and stays as it is. Sentences that describe the Book button **on the scanned page** stay too.
- **Names must agree.** Unit test over ten languages: the quoted names in `make-page`, `receive-requests`, `booking-link`, `payment-page`, `qr-code-contact-form` and `book.where` are the `tile.*` names and `kind.question` of `messages/page-editor`. If C-47 changed a name, the screen wins: correct the sentence and say so in the report.
- **Providers must agree.** Unit test: every name in `paymentProviderNames` is in `payment-page.summary` and `payment-page.steps.0` of every language. So a provider added later cannot be forgotten here.
- **Done when:** both tests pass; `/help`, `/help/payment-page`, `/pricing`, `/create`, `/qr-code-landing-page` and `/qr-code-contact-form` have pictures at 360 and 1280 px in en, de and uk; no sideways scroll at 320 px in any language; the help search finds the article by "payment" and "PayPal"; no sentence in help tells people to "turn on" the form or the Book button in an editor.
