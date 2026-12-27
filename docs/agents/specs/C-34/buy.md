# C-34 · Sign in, create, packs: exact specification

Mockups: `Login`, `LoginSent`, `LoginDesktop`, `Create`, `CreateCredit`, `CreateDesktop`, `Packs`, `PacksDesktop`. Pictures: `20`, `21`, `22`, `27`. Rules: `README.md`. Texts: `buy-texts.json`.

**Money passes through these pages.** Server actions, field names, hidden fields, consent logic, Terms version, draft saving, link checks and conversion events do not change. A consent box is never ticked for the person.

## 1. `/login`
1. Centred, max width 400 px, ground white, no card: the mark 88 px (decorative), h1 `title` (38 px, 44 px), `intro` in `muted` 17 px.
2. Label `form.email`, field 56 px, main button `form.submit` 56 px full width, under it `form.help` in `muted` 15 px, centred. An error takes the place of `form.help` directly **under the field**, as today with `aria-invalid` and `aria-describedby`.
3. `linkExpired` stands above the label, `alert-soft` ground, radius 14.
4. Sent: `mail` 40 px in a circle of 88 px (`evergreen-soft`), h1 `form.sentTitle`, `form.sentBody` with the address in 600, `form.sentNote`. Then the quiet button `form.otherEmail`: it brings the empty form back and focus goes to the field. `role="status"` and `login-sent` stay.
5. `?email=`, `?next=` and `?error=` work as today. The page stays prerendered.

## 2. `/create`
1. Same hero as the generator after C-24 (`aqua-soft`, two columns from 1024 px): h1 `create.createTitle`, `create.lead`; the white box with the kind pill and the fields; the tortoise with a live picture of the chosen design; then the rows, the consent and the button. From 1024 px only the tortoise is on the right.
   The canceled notice stands under the lead, `role="status"`.
2. White box: kind pill, nine kinds and focus as in C-24 (`create-kind-…` stay). Website: field 56 px, label `formUi.link` for screen readers only, under it `formUi.linkHelp` or the error. Other kinds: their labels as today, then `formUi.contentHelp` or the error.
3. Tortoise 260 px (400 px): the sample link of today, never the typed link, because the real short link exists only after payment. `styleMessages.sampleNote` stands under it in 14 px `muted`; `ScanCheckNote` as today.
4. White group, two rows: **Design** `design`, value = the name of the preset → the sheet of C-24 with all controls of `/create`, the frame and "More settings" too; **Name** `tag`, value `formUi.optional`, a `<details>` with the field (`aria-label` = `formUi.nameShort`, placeholder `example`) and `private`. It is open when a draft has a name.
   The sheet must not take the fields out of the form: what is chosen there is sent and saved in the draft.
5. Consent: white block, radius 14, the native checkbox 24 px, `formUi.consent`, the whole block is the label. Then the main button `formUi.pay` (56 px, full width), then in 14 px `formUi.oneTime` and `formUi.accept` with the two links. `formUi.payment` goes away.
6. With credits: the main button "Use 1 credit" first; "Pay €29 instead" as a text button with `chevron-down` that opens consent and payment, as today.
7. Below, white ground, three points (icons `edit`, `download`, `shield`): `editTitle`/`editText`, `downloadTitle`/`downloadText`, `worksTitle` with `site.home.onlyStops`. Then one row `stack`: `moreCodes`, second line `moreCodesText` → `/packs`. The green card with the old list goes away.
8. The space of the streamed form is reserved: no layout shift when it arrives. Without JavaScript the page still shows a form that can be sent, as today.

## 3. `/packs`
1. Max width 560 px. h1 `packs.title`, `packs.lead`. The canceled notice, and for a signed-in buyer with credits one `evergreen-soft` row: `packs.balance`, `packs.makeNow`, chevron → `/dashboard/bulk`.
2. **One form instead of two.** Two native radio buttons `name="sku"` (`pack_10`, `pack_50`), look and measures of the choices on `/pricing` (C-32): "10 codes" with `packs.codeNote`, right the price. `pack_10` is chosen at first; `#pack_50` in the address chooses 50, and `/create?sku=pack_50` still ends there.
3. Consent block on `quiet` ground, main button `packs.payFor`, then `formUi.oneTime` and `packs.accept`. Price, percent and number come from `modules/billing`.
   Changing the pack keeps the tick (the words are the same) and removes an old error. The server action checks `sku` and `consent` as today.
4. `packs.points` with `check`, `site.home.onlyStops` in `muted`, then the text link `packs.needOne` with chevron → `/create`.
5. Without JavaScript: both packs can be bought; the button then says `packs.buy` without a number that could be wrong. Say in the report how you solved it.

## data-testid
Keep all of `login-…`, `create-…`, `paid-content-help`, `style-…`. `pack-consent-pack_10` and `pack-checkout-pack_10` stay and follow the chosen pack (`…pack_50`). New: `login-again`, `create-name-row`, `create-design-row`, `pack-option-pack_10`, `pack-option-pack_50`, `packs-one`.

## Files
May touch: `app/[lang]/login/` (not `actions.ts`), `app/[lang]/create/page.tsx`, `create-form.tsx`, `draft.ts` only if the sheet needs it, `app/[lang]/packs/page.tsx`, `pack-button.tsx`, `app/_components/style`, `messages/login`, `messages/site`, `messages/packs`, e2e and its helpers. Not: any `actions.ts`, `modules/`, `/create/done`, `/packs/done`.

## Tests
- Every old check of buying, credits, consent (browser **and** server), managed payments, kinds, styles, buyer language and prerendering stays. Only steps change: open the design sheet, open the name row, choose the pack.
- New `e2e/new-look-buy.spec.ts`: buy a website code and a Wi-Fi code with a design from the sheet and a name, and find both at the fake Stripe and in My codes; cancel at Stripe and come back: kind, fields, name and design are there; buy 50 codes with the keyboard alone, the fake Stripe gets `pack_50` and its price; no tick, no checkout, for each pack; a dangerous or `http` link shows its message under the field; "Use another email" works; 320 px in ten languages; axe in each state.
- Lighthouse on `/create` and `/login` stays at 0.95 or higher. `/login` is close to the limit today: put three local or CI numbers before and after in the report.
