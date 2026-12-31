# C-39 · Making and editing a page

Screens: `screens/2-owner-fills-page.png`. Mockup: `kind`, `edit`, `pc1`. Texts: `texts/editor.json`, namespace `page-editor`. Merge only after Claude confirms that the production Worker knows the type `page`.

## 1. A new code
The approved first screen asks "What should the code open?" with three rows: `kind.website`, `kind.page`, `kind.other`.
- `/create` starts with these rows above the present form instead of the kind picker. "My website" is chosen from the start and its field is open, so buying a link code takes **not one tap more** than today. "Wi-Fi, contact, PDF and more" opens the present kinds; there is no PDF kind, so the words are
  `kind.other` from the texts, not those of the mockup. `?kind=page` opens the page kind (for links from help and search pages).
- "Landing page" (`kind.page`, until C-45 "A page we make for you") asks only what is needed before paying: **name** (required), **text**, and the **drawing** (the offered pictures in a row that scrolls sideways, radio buttons). Under them the live preview in the phone frame of the mockup. The sentence `afterPaying` says that everything else is filled in afterwards.
- A code with this kind is bought by card or credit exactly like any other (`startCheckout`, `createWithCredit`; new branch in `dynamicContentFromForm`, `contentType: "page"`). The page row is saved together with the pending code. If saving the page fails, there is no checkout. The draft in `sessionStorage` keeps the three fields.
- On `/create/done` a page code gets one more button, `fillIn`, which leads to the editor (through sign-in, `next`). The email after the purchase names the kind and the page's name, and links there too.
- The bulk form and the API still make link codes only.

## 2. Existing codes
On the page of a code (`/dashboard/codes/[id]`) stand two rows, "My link" and "Landing page", with the one that opens now marked (C-45, texts `texts/link-or-page.json`; before that the change was hidden in the edit sheet and the dots menu):
- to the page: asks once (`switch.title`, `switch.text`), makes a page with the code's name, or brings back the earlier one, and opens the editor. The link is kept in `destination`;
- to the link: asks once (`switch.back`), then saves the kept link through all its present checks. Without a kept link the known link form opens.
- "Edit" in the chosen row opens the link form or the editor.
- This loosens "a code keeps its kind" in ADR 0012 and in `saveCode` **only** between link and page, in both directions. Other kinds stay as they are. The printed code never changes; the sentence `same` says so.

## 3. The editor, `/dashboard/codes/[id]/page`
Rights as for editing a code; otherwise `notFound()`. A stopped code: not editable, as today.
- **Phone:** header with "My codes"; h1 `title`; line `liveAt` with the check icon and the short link; rows; at the bottom, fixed above the safe area, `view` (eye) and the main button `save`. "View" opens the preview in a sheet over the whole screen.
- **From 860 px:** two columns as in the mockup: rows left, live preview 340 px right, "Save changes" at the top.
- **Rows:** Picture and colour · Name and text · Main button (switch) · Call, email and map (switch) · Contact form (switch) · Book button (switch) · Opening hours (switch) · Extra text. Second line: what is set now ("Garden, green"; "Fern & Field"; "Two buttons"; "Mon to Sat"). A row opens a sheet with its fields; the switch is a control of its own.
  *Main button*, *map* and *extra text* are not rows in the mockup, but its café page has them, so the owner needs a place for them.
- **Contact form** and **Book button** appear with C-40 and C-41. Until then neither row nor hint is shown.
- With `page_form` missing in the plan (from C-40): both rows stand there without a switch, with `inPlans` and a chevron to `/pricing`. One line, no locks, no pop-ups.
- **Picture and colour:** the drawings with `offered: true` from the list in `modules/pages` (three in a row, any number; the chosen one is shown too if it is no longer offered) and "Your own photo"; eight colours as circles of 44 px with their names (`aria-label`, `aria-pressed`); logo: letter or file. Every tap shows in the preview at once.
- **Hours:** seven rows with a switch, from, to; `hours.addBreak` for a second span; `hours.copyToAll`. Time zone from the browser, shown as text, can be changed.
- **Saving:** one server action for the whole page. It checks rights, `validatePage`, every link with `screenDestination(url, "edit", codeId)`, then saves and `revalidatePath`s like `saveCode`. Errors open the sheet of the field. Two people editing: the later save must not wipe out the earlier one unseen; send `updated_at` along and answer `error.changedElsewhere`.
- Leaving with unsaved changes: `beforeunload` and the question `leave.title`.
- The name of the page and the name of the code are two things: the second is private. A new page takes the code's name once.

## 4. Preview
An `<iframe sandbox srcdoc>` with the output of `renderPage`, title `preview`, 390 px wide and scaled down. No scripts inside, links do nothing, no request to our server while typing. It is never a second version of the page in React.

## 5. Photos and logos
- The browser turns the file into our own picture, in the manner of `logoFromFile`: cover at most 1200 × 630, cut to the middle, logo 256 × 256; WebP where the browser can, otherwise JPEG; quality lowered until the cover is at most 200 KB and the logo 60 KB. Input up to 12 MB: JPG, PNG, WebP, HEIC only where the browser can read it. Drawing it anew
  also removes the place and time a phone writes into photos; test that.
- The server accepts only signed-in people with `codes.edit`, checks the first bytes, the real size in pixels and the weight, and stores by SHA-256. Limit: 60 uploads per account and day.
- `modules/files`: new table `page_images` (`id` = SHA-256, `type`, `bytes` only when R2 is not set up, `r2_bucket`, `account_id`, `created_at`, `used_at`), same bucket, prefix `pages/`. `send()` in `r2.ts` writes a fixed `image/png` today: let the caller give the type. Unlike logos there is no second copy in the database (ADR 0013 explains the cost); if R2 cannot answer, the page shows the drawing that suits the colour.
- Served from `/api/pages/files/<id>` on our site (an address without a file ending outside `/api` would be rewritten to a language page by `proxy.ts`): `immutable`, `nosniff`, `Content-Type` from the table, never from the request; `Content-Security-Policy: default-src 'none'`. Unknown: 404.
- `/api/cron/files` deletes pictures that no page has used for 30 days, checked again while deleting, as for logos.
- `width`, `height` and `fetchpriority="high"` on the cover, so nothing jumps.

## Files
May touch: `app/[lang]/create/**`, `app/_lib/{dynamic-content,hosted-input}.ts`, `app/[lang]/dashboard/codes/[id]/**`, `dashboard/actions.ts`, `app/api/pages/files/**` (new), `modules/billing/server/checkout.ts` and `modules/bulk/server/create.ts` (only to save the page row with the reserved code), `app/_components/account/` (the switch), `modules/{pages,files}/**`, `modules/codes/server/repository.ts` (type change between link and page), `modules/notifications/domain/purchase.ts`, `app/api/cron/files`,
`messages/page-editor/**` and texts that name changed buttons, one migration, e2e.
Must not touch: amounts, consent and steps of the checkout; `workers/**`; `resolve.ts`.

## Tests
- e2e: buy a page code by card (all old purchase checks stay) and with a credit; fill every row; the scanned page shows it; switch parts off and on, nothing typed is lost; link to page to link again, the slug and the printed picture stay the same; two editors at once; a viewer gets 404; another account's code gives 404.
- Photo: a JPEG with GPS data comes out without it; a text file named `.jpg` is refused; R2 down: the page opens with a drawing; a picture in use survives the nightly job.
- The preview's HTML equals the public page's HTML for the same content.
- 360 px: the whole way from `/create` to a saved page without sideways scrolling, keyboard only at 1280 px.
