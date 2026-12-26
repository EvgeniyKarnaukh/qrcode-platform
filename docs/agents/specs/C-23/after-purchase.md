# C-28 · After a purchase, invitation, transfer of a code: exact specification

Mockups: `DoneCode`, `DonePack`, `DonePlan`, `Invite`, `Transfer`, `DoneDesktop`. Picture: `screens/9-after-purchase.png`. Rules and shared parts: `README.md`.
Texts: `after-purchase-texts.json` (its `_note` says where each object goes). All other words exist already.

Five screens with one idea: a picture, what happened in a few words, one button. The tortoise is happy only when something was really paid.

## Shared frame (new, `app/_components/account/moment.tsx`)
- Header: one line, 60 px, no border: the mark and "Lifetime QR Code" (600 18 px), linking to the home page. No menu, no tabs, no back link: these people may not be signed in.
- `<main>` on white, one column centred both ways, at least the height of the window (`min-height: 100dvh` minus the header), padding as in `README.md`. In it from top to bottom, gap 16 px, text centred: picture, h1 (display 600, 38 px,
  52 px from 640 px, `text-wrap: balance`), one paragraph (17 px `muted`, max 400 px, balanced), main button (56 px high; full width on a phone, at least 260 px wide from 640 px), at most one text button (600, `evergreen`, 44 px).
- A note at the very bottom of `<main>`: 15 px `muted`, centred, max 400 px.
- Footer: `SiteFooter languages`.
- Header and the single `<main>` stand outside `Suspense`. While the page checks the payment: the existing "confirming" text in the middle, `role="status"`.
- Addresses and names wrap anywhere; nothing scrolls sideways at 360 px in en, de, uk.
- `robots`, metadata, `PurchaseConversion`, `ClearDraft`, the confirmation email in `after()` and every check of the session id stay exactly as they are.

## 1. One code, `/create/done`
1. Picture: the happy tortoise with **the buyer's real code** in its own design on the shell, 250 px wide (290 px from 640 px). It must scan from the screen.
2. h1 `codeDone.ready`. Paragraph: `codeDone.opens` with the destination without `https://` in `ink`; for content codes the existing `opensContent`.
3. Main button `codeDone.download` opens a sheet with three rows, 68 px, hairlines, chevron: **PNG** (`pngText`), **SVG** (`svgText`), **PDF** (`pdfText`). The first two download at once and the sheet stays open. PDF leads to the print sizes: the same `PrintBar compact` as on
   the code page, in the same sheet, with the existing words. Then "Close".
4. Text button `codeDone.openCodes`: the same address as `dashboard` today (sign-in with the email filled in). Already signed in with this email: straight to `/dashboard`.
5. Note: `codeDone.findUnder` with the email in `ink`; not when signed in with this email. Under it the existing `short` and the short link (`short-link`): the mockup has no room for it, but a buyer must be able to read what is printed in the code.
- Processing: no tortoise party. `LogoMark` drawing 96 px, existing title and text, main button `again`.
- Missing and unavailable (`done-missing`, `done-unavailable`): the same, main button `signIn`. No code, no email, no download.

## 2. A pack, `/packs/done`
1. `HappyTurtle` 220 px. h1 `packDone.title`. Paragraph `packDone.text`. When the account has more credits than this pack brought, the existing `balance` follows as its own sentence in a second line.
2. Signed in as the buyer: main button `makeCodes` to `/dashboard/bulk`, text button `packDone.oneByOne` to `/create`.
   Otherwise: main button `signInAndMake` and the note `otherEmail`, as today.
- Processing and not found: as in 1, with today's texts and addresses.

## 3. A plan, `/pricing/done`
1. `HappyTurtle` 220 px, h1 `planDone.welcome` with the name of the plan.
2. Paragraph: the existing `subscription.dateLines` (`renews`, `ends` or `periodEnd`, by `subscriptionDateKey`) with period and date. The mockup's "€990 a year" is not used: with a discount it would be false. No date yet: the name of the period alone.
   Status other than `active`: a second line with its label.
3. Main button `planDone.openAccount` to `/dashboard`. Note `signInNote`, only when not signed in.
- Processing: `LogoMark`, existing texts, main button `checkAgain`, text button `back`.

## 4. Invitation, `/invite/[token]`
1. Picture: a circle of 104 px, ground `#ffe3db`, the first letter of the inviter's address in upper case (display 600, 44 px), hidden from screen readers.
2. h1 `inviteScreen.title`; paragraph `leadAdmin`, `leadEditor` or `leadViewer`.
3. Signed in with the right address: main button `join` (disabled while it runs), note `joinAs`. Not signed in: main button `signIn` with the same address as today, the same note.
4. Errors `failed` and `seatsFull`: in `alert`, `role="alert"`, above the button; the button stays.
5. Another address: `wrongEmail` as the paragraph, main button `openCodes` to `/dashboard` (sign-out is in the round menu there).
6. Invalid or used: `LogoMark`, h1 `linkScreen.expired`, paragraph `invite.invalid`, no button.

## 5. Transfer, `/transfer/[token]`
1. Picture: the code itself, 190 px, **in its own design**. `getTransferOffer` returns two more fields for this, `qrText` and `style` (read only; logo through `loadDesign`, as in `/create/done`). The destination stays hidden, as today.
2. h1 `transferScreen.title`, paragraph `transferScreen.lead`; a code without a name shows its short link in place of the name. Note: the existing `transfer.note`.
3. Buttons, errors, another address and an invalid link as in 4: `accept`, `transferScreen.signIn`, `wrongEmail`, `transfer.invalid`.

## After "Join" and "Accept"
The mockup shows one more screen with "Open my codes". It is not needed: the two actions already lead to My codes, with `?joined=1` and `?received=1`, which nothing reads today. My codes now shows its status line there: `inviteScreen.joined` or the existing `transfer.accepted`,
once (remove the parameter from the address without a reload, so that it does not come back). The two server actions do not change.

## data-testid
Keep `code-ready` with `data-slug`, `short-link`, `open-dashboard`, `download-png`, `download-svg`, `done-missing`, `done-unavailable`, `done-sign-in`, `subscription-ready` with `data-plan` and `data-period`, `subscription-done-plan` (on the plan's name in the h1), `subscription-renewal-date`
(on the paragraph), `subscription-processing`, `subscription-check-again`, `subscription-my-codes`, and all `invite-…` and `transfer-…`. New: `done-download` (main button), `done-download-sheet`, `done-print`, `pack-ready` with `data-credits`, `pack-make`, `pack-one`, `account-notice` (status line in My codes).

## Files
May touch: the five routes, `app/_components/account/moment.tsx`, `app/_components/code-picture.tsx` and `turtle.tsx` (only what these pages use; other pages must look the same), `getTransferOffer` with its type, `dashboard/page.tsx` for the status line, the catalogs, e2e and its helpers. Delete `celebrate` and other props of `CodePicture` that nothing
uses any more. No change to checkout, webhooks, billing, emails, the invite and transfer rules.

## Tests
- Every spec that buys a code, a pack or a plan, joins a team or takes a code: new steps, every old check kept (`permanent-code`, `dynamic-types`, `buyer-language`, `payment-events`, `managed-payments`, `subscriptions`, `agency-ui`, `accessibility`, `logo-files`, the helpers). `permanent-code` still scans the picture and the downloaded files.
- New `e2e/new-look-after-purchase.spec.ts`, desktop and 360 px, in the manner of `new-look-many-codes.spec.ts`: every screen and state above, both sheets, axe, no sideways scroll in en, de, uk, pictures attached. Also:
  - the picture on the shell, with a logo and colours chosen before the purchase, decodes to the short link; the same for the code on the transfer page;
  - a refunded code shows neither code, email nor download; a stranger with a foreign transfer link and the wrong address sees no accept button;
  - joining and accepting show the status line once; after a reload it is gone.
