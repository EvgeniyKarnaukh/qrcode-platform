# ADR 0003: A paid code never stops working

Status: accepted · 2026-11-28

## Decision
Statuses `active` and `archived` both redirect. Archive only hides a code in the dashboard. A code stops only for `blocked` (abuse review), `refunded` or `disputed`, and these exceptions are stated in the refund policy.
Ending a subscription never changes a code's status; only tools are locked (phase 3).

Deleting an account does not stop its paid codes either: they lose their owner and keep redirecting to the last destination
(Privacy Policy, "How long we keep it"). Their edge record has an empty `ownerId`.

## Enforcement
`modules/redirect/domain/resolve.test.ts` and `workers/redirect/src/index.test.ts` run in CI on every PR. A PR that changes these rules needs the founder's explicit approval.
