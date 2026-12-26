# C-26, part 2 · API: exact specification

Mockups: `Api`, `ApiKey`, `ApiRevoke`, `ApiDesktop`. Picture: `screens/5-api.png`. Rules and shared parts: `README.md`.
Texts: `kits-api-texts.json`, object `api`. The rest exists already. The object `docs` and both `metaTitle` do not change.

## Page, `/dashboard/api`
1. `AccountHeader`, tab API, back link "My codes". h1 "API"; on its right the link "Documentation" to `/developers` (600, `evergreen`,
   no underline, 44 px high). This page has two equal actions, so there is **no filled button** on it.
2. "Requests today" (`muted`) left, `usage` (600) right, below them a bar: 8 px, radius 4, quiet ground, `aqua` fill (at least 2 % when
   above 0, at most 100 %), `aria-hidden`. Under it `resets`, 14 px `muted`. Then the status line.
3. Section "Keys": h2 600 19 px, right the text button "New key" with `plus` (600, `evergreen`, 44 px). Rows: name (500, wraps), second line
   `lastUsed` or `neverUsed`, three dots. No keys: `keysEmpty`.
4. Section "Daily scan report": the same with "Add address". Under the heading `webhooksShort`, 15 px `muted`. Rows: the address without `https://`,
   second line: switched off → `off` in `alert`; otherwise `lastDelivery`; never delivered → `firstReport`. No addresses: `webhooksEmpty`.
- The space above a section is 26 px, 36 px from 640 px.
- No right: header, h1, `noRole`. No plan: header, h1, `notIncluded` with the plans link.

## Sheets
- **New key:** title `newKey`, field label `keyName`, today's placeholder and limit, "Create key" and "Close".
- **Add address:** title `webhookTitle`, label `webhookUrl`, today's placeholder, under the field `webhooksIntro` (15 px `muted`: it says when and how), `addWebhook`
  and "Close".
- **Secret** (after either): it takes the place of the form in one step. Title `copyTitle`, text `newKeyNote` or `newSecretNote`; the whole value in monospace
  16 px on quiet ground, radius 14, padding 18 px, breaks anywhere, `select-all`; main button "Copy" with the icon (56 px, "Copied" after success, announced);
  quiet button "I saved it" over the full width.
  - It closes **only** with "I saved it": not with Escape, not with a tap on the backdrop, because the value is never shown again. Add an optional
    `dismissible` prop to `Sheet` (default true).
  - If copying is refused by the browser, the value gets selected instead and "Copy" stays.
  - The secret lives only in the component's state: never in the URL, storage, a log or a status line. It is gone when the sheet closes.
- **Key menu:** name; second line = key prefix (monospace) and last use; `revokeKey` in `alert`. Then the question `revokeTitle`, `revokeConfirm`, danger
  `revokeYes`, quiet "Keep" with the focus.
- **Address menu:** address; its second line; `sendTest`; `enable` only when switched off; `stop` in `alert`. Then the question `stopTitle`, `removeQuestion`,
  danger `removeYes`, quiet "Keep".
  - Send test: the menu stays open while it runs; then it closes and the page's status line shows the server's message. An error stays in the menu.

## data-testid
Keep `api-not-included`, `api-key-name`, `api-key-create`, `api-key-secret`, `webhook-secret`, `api-key-revoke` (menu row), `api-key-revoke-question`,
`-yes`, `-keep`, `webhook-remove` (menu row) with the same three, and the input id `webhook-url`. New: `open-new-key`, `open-new-webhook`,
`api-key-row`, `webhook-row`, `api-key-menu`, `webhook-menu`, `webhook-create`, `webhook-test`, `webhook-enable`, `secret-copy`, `secret-saved`, `api-status`.

## Tests for both parts
- `business-features`, `confirm-delete`, `accessibility`: new steps, every old check kept. After this card `confirm-action.tsx` has no user in these two
  sections; delete it if nothing else imports it.
- New `e2e/new-look-kits.spec.ts` and `new-look-api.spec.ts`, desktop and 360 px, in the manner of `new-look-team.spec.ts`: every screen, sheet and menu, axe, no
  sideways scroll in en, de, uk, pictures attached. Also: a kit made with a swatch, a logo and a frame is saved with exactly these values (read it from
  the database); the free generator and /create still pass their specs untouched; Escape does not close the secret; the
  secret is not in the page after "I saved it" and a reload.
