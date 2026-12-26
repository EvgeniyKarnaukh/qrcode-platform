# C-23 · Team: exact specification

Mockups: `Main` (page), `TeamInvite`, `TeamMember` (menu), `TeamRemove` (question), `TeamDesktop`.
Picture: `screens/1-team.png`. Read `README.md` in this folder first: the shared parts are built in this card.
Texts: `team-texts.json`, copy them into `messages/dashboard-team/*.ts` (`close` into
`messages/site-chrome/*.ts`, because every section uses it).

## Page
1. `AccountHeader`, active tab Team, back link "My codes".
2. One line: h1 "Team" left, main button "Invite" with the `plus` icon right (only with
   `members.manage`). Below: "4 of 10 seats", `muted`, 16 px (17 px from 640 px). Then the status line.
3. The list, a `<ul>` with a hairline on top and under each row. A row: 44 px round avatar, email
   (500, wraps) with the second line, three dots. Gap 14 px, padding 14 px 0.
   - Avatar: first letter of the email in upper case, `aria-hidden`, `font-display` 600 18 px, `ink` on one
     of `#ddf3ef #ffe3db #e3e9fb #fdf0cf #f0e4f7`, by position in the list, the owner first.
   - The owner is the first row, without dots.
   - Second line: owner or joined member: the role from `workspaces.roles`. If the row is the signed-in
     person: `you` with that role ("Owner, you"). Invited: `invitedAdmin|Editor|Viewer`. Expired:
     `inviteExpired`, in `alert`.
   - Dots only with `members.manage`.
4. Nothing else on the page. Remove the old forms, cards, "Joined" and "Status".

Without a team plan: header, h1 and the existing note with its link to the plans; no button and no list.

## Invite (sheet)
- Title "Invite someone". Email field: label is the existing `email` text, `type="email"`, `required`,
  `maxLength={254}`, `autocomplete="off"`, placeholder `name@company.com` (not translated).
- Role: three real radio inputs named `role` in a `fieldset` with a visually hidden legend (existing `role`
  text). Each is a row of at least 64 px with a hairline on top: name 600 16 px, note 15 px `muted`, a check
  mark (`evergreen`, 22 px, new icon `check`) on the chosen one. The whole row is the label. Keyboard
  focus is visible on the row. Order Admin, Editor, Viewer; **Editor is chosen at first**.
- Buttons side by side, equal width: "Send invite" (main), "Close" (quiet).
- `inviteMemberAction`. On success: close, status "Invite sent to {email}.", the new row is in the list.
- No free seat: the button still opens the sheet; the existing server error explains it.

## Three dots
| State of the person | Actions in order |
| --- | --- |
| Joined | Change role · Remove from team |
| Invited or expired | Send invite again · Change role · Cancel invite |

- **Send invite again:** `inviteMemberAction` with the same email and role, at once, no question. Close, status
  "Invite sent to {email}.". An error of this one shows inside the open menu.
- **Change role (sheet):** title `changeRole`, the same three rows with the present role chosen, "Save" and
  "Close". Joined: `changeMemberRoleAction`. Invited or expired: `inviteMemberAction` with the new role, as
  today (it sends a new email), and the status says so with `inviteSent`. Otherwise the status is `saved`.
- **Remove / Cancel invite (sheet):** title and text from `removeTitle`/`removeText` or
  `cancelInviteTitle`/`cancelInviteText`; danger button "Remove" or "Cancel invite", quiet button "Keep"
  (existing `keep`), which has the focus. `removeMemberAction`.
- Someone may remove themselves, as today: the server then moves them to their own account.

## Code
- `team/page.tsx` stays the server page. `InviteForm` and `MemberControls` leave
  `team/workspace-controls.tsx`; the new client code goes to `team/team-board.tsx`. The other exports of
  `workspace-controls.tsx` (clients, transfers, account switcher) do not change.
- One place holds which sheet is open and for whom. If the person is no longer in the list after a
  refresh, close the sheet.
- `data-testid`: keep `team-seat-usage`, `team-plan-note`, `team-owner`, `team-member` (with `data-role`,
  `data-state`), `member-email`, `invite-member-form` (now the form in the sheet), `invite-member-email`,
  `invite-member` (submit), `resend-member-invite`, `change-member-role` (submit), `remove-member` (menu
  action), `remove-member-question`, `-yes`, `-keep`. New: `open-invite`, `member-menu`,
  `open-change-role`, `member-role-admin|editor|viewer` (the radios), `team-status`.

## Tests
- `e2e/agency-ui.spec.ts`, `confirm-delete.spec.ts`, `accessibility.spec.ts`: new steps, every old check kept.
  Where they check that a viewer or a free account has no `invite-member-form`, check that
  `open-invite` is not there either.
- After `page.goto` a tap can come before React is ready. Open sheets in tests with a helper in
  `e2e/helpers.ts` that taps until the sheet is visible (`expect(...).toPass`), not with fixed waits.
- New `e2e/new-look-team.spec.ts`, desktop and a 360 px phone: invite, menu, role, remove; Escape and backdrop
  close; focus goes in and comes back; an error (inviting the owner's own email) stays in the sheet
  with the typed email; axe on each open sheet and on the menu; no sideways scroll in en, de, uk; language
  switch in the footer changes the language; pictures attached (README section 5).
