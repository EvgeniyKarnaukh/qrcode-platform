# ADR 0010: Workspaces: teams act in the owner's account, clients are labels, transfers move codes

Status: accepted · 2026-12-21

## Context
Business (3 seats) and Agency (10 seats, 25 client workspaces) are sold with teams and client
workspaces (ADR 0009 limits). Agencies also hand finished codes to their clients. Codes, credits,
receipts and the subscription all hang on `owner_id` = the paying user, and every redirect record
carries that owner (ADR 0006). Changing ownership of everything to an "organisation" table eight
days before launch would touch every module and the redirect path.

## Decision
- **The account is the paying user.** Nothing about ownership changes: codes, credits, receipts and
  the subscription stay on `owner_id`. `modules/workspaces` adds people around it.
- **Team members act inside the owner's account** with a role: `admin` (codes, clients, members),
  `editor` (codes, make codes from credits), `viewer` (read codes, stats, reports). Only the owner
  manages billing and transfers codes out. Roles map to permissions in
  `modules/workspaces/domain/roles.ts`; pages and actions ask `hasPermission(context, …)`.
- **Which account:** `getAccountContext(userId, email)` returns the account chosen with
  `switchAccount` (cookie `ltqr_account`, a hint only, re-checked on every request) or the user's own.
  A membership counts only while the owner's plan includes `team`; when the subscription ends, members
  lose access, the owner keeps everything, and every code keeps working (ADR 0003). Only the first
  members who joined, up to `teamSeats − 1`, have access; after a downgrade the latest joiners wait
  for a free seat (joining also re-checks seats).
- **Invites** go by email with a one-time link (32 random bytes; only the SHA-256 is stored), valid
  7 days, accepted only by the person signed in with the invited, confirmed email. Open invites take a seat, so
  the plan's `teamSeats` (owner included) holds before anyone accepts.
- **Clients are labels on codes** (`codes.client_id`, table `clients`), limited by
  `clientWorkspaces` and the `client_workspaces` feature. Archiving a client frees a slot and keeps its
  codes, labelled and working. Removing a label always works, even without the plan.
- **Transfers move one code to another account for good.** The owner offers a code to an email (link
  valid 14 days, one open offer per code); the person signed in with that email accepts; then
  `modules/codes.transferCodeOwnership` changes `owner_id`, clears the client label and updates the
  edge record. The code redirects throughout. Scan history moves with the code; receipts stay with
  the buyer.
- All writes and all member reads go through the server with the service role after these checks
  (role, plan, seats: rules an RLS policy cannot see). The new tables have RLS with owner-only read
  policies; there is no member read policy on `codes`.

## Consequences
- Every dashboard page that reads or writes codes must use `getAccountContext` instead of `user.id`.
  This PR wires the code list, edit, archive, design and scan pages; C-10 wires bulk, export and the
  account switcher, team and client screens (server actions are ready in
  `app/[lang]/dashboard/workspace-actions.ts`).
- A refund or chargeback of the purchase a code came from still stops that code after a transfer
  (ADR 0003, ADR 0009). Agencies hand over codes they paid for, so this is rare and accepted.
- Supabase's "invite user" email template is not used: invites are our own branded email via Resend.
