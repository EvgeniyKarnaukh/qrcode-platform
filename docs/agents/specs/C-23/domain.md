# C-25, part 2 · Own domain: exact specification

Mockups: `Domain` (step 1), `DomainRecord` (step 2), `DomainWorks` (step 3), `DomainDesktop`. Picture:
`screens/3-domain.png`. Rules and shared parts: `README.md`. Texts: `clients-domain-texts.json`, object `domain`.
The strings not in it exist already (`errors`, `status`, `issuingHelp`, `brokenHelp`, `notYet`, `proxyNote` …).
`messages/domains` is also used by an email in `modules/domains`: do not touch its `email` object.

One step per screen. The page shows the step the domain is in.

## Which screen
| Situation | Screen |
| --- | --- |
| No domain, plan includes it, role may change | Step 1 |
| One domain, `waiting_dns` or `issuing` | Step 2 |
| One domain, `active` | Step 3 |
| One domain, broken | Step 2, with the broken warning first |
| Several domains (Agency) | A list of rows: host 600 17 px, second line the status word (`evergreen` works, `alert` broken, else `muted`), chevron. A row opens that domain's screen at `?domain=<id>`; from 640 px the link back to the list stands above. "Add another domain" is the main button of the list |
| Plan does not include it | `domains-note` with the plans link. Existing domains stay visible, and Disconnect and "Use ltqr.net for all my codes" keep working |
| Role may only read | The screen without buttons, and `readOnly` |

An unknown `?domain` shows the list or the only domain, never an error.

## Step 1
Centred: tortoise (`LogoMark` drawing at 96 px, 112 px from 640 px), h1 `startTitle` (40 px, 52 px), `startText`
(17 px, `muted`, at most 420 px wide), the field, the main button "Connect" (56 px high; under the field on a
phone, beside it from 640 px, together at most 520 px). Label of the field: existing `label`, visually hidden.
Placeholder `go.yourbrand.com`. The error under the field, in `alert`, tied with `aria-describedby`. At the bottom
the promise, 15 px, `muted`.

## Step 2
1. h1 "Add one record", then `recordIntro`. (The mockup names the domain there; use the general sentence.)
2. Broken: `brokenHelp` in `alert` right under the h1. Issuing: `issuingHelp` in the same place, `ink`.
3. Three rows with hairlines: label 14 px `muted`, value 17 px 500, wraps anywhere; "Copy" with the `copy` icon on
   Name and Value (44 px high, `evergreen`), which turns to "Copied" for 2 s and is announced.
   - **Name:** if the host has exactly three parts, only the first ("go"). Otherwise the full host, because
     we cannot know where the main domain begins (go.brand.co.uk).
4. Main button "I added it, check now" (`checking` while it runs). Under it one `role="status"` line: `autoCheck`, or
   after a check that found nothing `notYet`, or the error.
5. "Not working?": native `details`. Three parts: `fullNameHint`; otherwise the existing `recordNameHint`. Then
   `proxyNote`.
6. The promise, and under it the text button "Disconnect" (15 px, `muted`, 44 px).
A broken domain that is `active` has no check button, as today.

## Step 3
Centred: a QR code of `https://<host>` (196 px, 220 px from 640 px; use the existing QR module, `aria-hidden`), h1 = the
host (32 px, 44 px; wraps), "Works" with the check icon in `evergreen` 600 17 px, `codesUsing` (17 px, `muted`), main button
"Use for all my codes" (full width on a phone). Its result (`changed`) is announced and shown in place of the
`codesUsing` line until the next load. Then the promise. Then text buttons in one line that may wrap: "Add another
domain" (only below the limit), "Use ltqr.net for all my codes" (only if a code uses the domain), "Disconnect".

## Sheets
- **Disconnect:** title `removeTitle`, text `removeText` (not for `waiting_dns`, nothing is printed yet), danger "Disconnect",
  quiet "Keep" with the focus. This question replaces the checkbox. The server refuses while codes use the address:
  the error stays in the sheet.
- **Add another domain:** the field and "Connect" of step 1 in a sheet, title = existing `add`.

## The warning
The promise is honest and stays visible on all three screens, as body text of at least 15 px with full contrast.
Never put it behind a tap.

## data-testid
Keep `domain-card` (the screen of one domain, with `data-state`), `domain-input`, `domain-add`, `domain-add-status`,
`domain-check`, `domain-check-status`, `domain-codes`, `domain-use-all`, `domain-use-all-status`, `domain-reset-all`,
`domain-remove-open`, `domain-remove` (yes in the sheet), `domain-remove-status`, `domains-note`, `domains-promise`,
`domains-usage` (in the list, and visually hidden elsewhere), `domains-full` (visually hidden text at the limit).
`domain-remove-confirm` goes away with the checkbox. New: `domain-remove-keep`, `domain-row`, `domain-another`.

## Tests for both parts
- `agency-ui`, `custom-domains`, `accessibility`: new steps, every old check kept.
- New `e2e/new-look-clients.spec.ts` and `new-look-domain.spec.ts`, desktop and 360 px, in the manner of
  `new-look-team.spec.ts`: every screen and sheet, axe, no sideways scroll in en, de, uk, pictures attached; a client
  with a 60-character name; a domain with three and with four parts; an Agency account with two domains.
