# C-31 · Account menu: exact specification

Approved by the founder on 27 December 2026. He said about the present menu: it is not clear what is only text and what is a link.
Mockups: `CodesMenu`, `CodesMenuDesktop` (only the menu in them is new; the page behind it does not change). Picture: `screens/14-account-menu.png`.
New texts: `account-menu-texts.json`. All other words exist. This replaces the look of `codes.md`, section 1, "account sheet".

**One rule:** everything that can be tapped is a white row with an icon on the left and a chevron on the right. The only plain text is the email.

## Look
- Ground of the sheet and of the panel: `quiet` (`#eef5f4`). On it groups in white, radius 16 px, no border, gap 10 px.
  Phone sheet: radius 24 px on top, padding 10 px 12 px 20 px plus the safe area. From 640 px the panel: 340 px, radius 20 px, padding 6 px 10 px 10 px, hairline border, shadow as today.
  `Sheet` gets one optional prop for this; no other sheet changes.
- **Row:** at least 48 px, padding 0 14 px, gap 14 px. Icon 21 px `evergreen`; the word 500 17 px `ink`; on the right the value in `muted` 15 px, then the chevron 18 px `muted`.
  Hairline between rows of one group, starting under the word, not under the icon. A pressed or hovered row has the ground `bg-ground`.
  Long words and long hosts wrap or shorten inside the row; the chevron always stays at the right edge.
- First line, 44 px: the email in `muted` 15 px, wraps. On phones a close button on the right (`close` icon, 44 px, `aria-label` = existing "Close"). It takes the place of the wide "Close" button at the bottom, in this sheet only.

## Groups, in this order
1. **Plan** (only when there is a subscription and the person is the owner). One row, 64 px, icon `card`, first line `planName` (600 17 px), second line `shortDates` with the same rules for renews, ends and periodEnd as today (`subscriptionDateKey`).
   A status that is not good stands above the date in `alert`. It stays a submit button with today's action `manageSubscription`, `aria-label` = "Manage subscription, {plan name}, {date}" from the existing strings, not glued sentences: use `aria-labelledby` on the parts if that is simpler. While it runs: `opening`; errors under the row, as today.
   Task L-18 will change where this row leads. Keep the row in `subscription-card.tsx`, so that only that file changes then.
2. More than one account: the switcher, same action, in its own group. Its select and button look like today.
3. **Phone only:** Clients `briefcase`, Team `people`, Own domain `globe`, Brand kits `design`, API `code`. Conditions, addresses and values exactly as today.
4. Receipts `receipt`, Folders and tags `folder`, Download everything `download`, Language `language`. Conditions as today.
   **Language:** the row shows the word, the name of the present language and `chevron-down`. `LanguageSwitcher` with the prop `row` lies over the whole row, so a tap anywhere opens the list of the phone. The row needs `relative`; the visible focus ring goes around the row.
5. Sign out `sign-out`, no chevron, its own group, same `POST` form.

The icons are already in `icon.tsx` and `row` in `language-switcher.tsx`. Links stay links, buttons stay buttons.
The whole menu of an owner with a plan must fit without scrolling at 390 × 720 px in English.

## Does not change
Which rows a person sees, addresses, actions, focus handling, closing, `#your-data`, the sheets "Folders and tags" and "Download everything" (they keep the wide Close button and the white ground), the past-due warning on My codes.
All `data-testid` stay. New: `account-menu-close`.

## Files
May touch: `app/_components/account/account-menu.tsx`, `account-menu-data.tsx`, `sheet.tsx` (the one prop), `app/[lang]/dashboard/subscription-card.tsx`, `messages/pricing`, e2e and its helpers. Delete `manageShort`, `dateLines` and other words and classes nothing uses any more.

## Tests
- Every spec that opens the menu keeps its checks. Where `closeDialog` pressed the wide Close button of this sheet, it presses `account-menu-close` or Escape.
- New `e2e/new-look-menu.spec.ts`, desktop and 360 px, en, de and uk, pictures attached, axe while open:
  owner with a plan, owner without one, a plan that ends, a past-due plan, a viewer in somebody else's account, two accounts;
  every link, button and select in the menu is at least 44 px high and has an icon, and nothing else in it looks like a row;
  choosing a language in the row changes the language and keeps the page; at 390 × 720 px "Sign out" is visible without scrolling; no sideways scroll at 320 px.
