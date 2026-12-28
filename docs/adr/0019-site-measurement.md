# ADR 0019: Consent-based site measurement and purchase attribution

Status: proposed · 2026-12-28 (founder's C-37 decision)

## Context
The owner needs to know which promotion leads to purchases. This is separate from scan counting (ADR 0008).

## Decision
- A v2 consent choice lasts 180 days. No Google script or request before affirmative relevant consent; a single idle-loaded tag addresses explicitly opted-in destinations.
- Manual page views use cleaned addresses; no explicit event from private routes. The purchase transaction is pseudonymous; never send checkout-session secrets, customer details or QR contents.
- First and latest external source are optional, validated and retained for 90 days in a first-party cookie. Checkout never relies on attribution; writes run after the response. Stripe metadata is unchanged. For subscriptions the session-to-subscription association handles either order of the two callbacks.
- A voluntary, checked answer on the paid result is write-once even without device consent.
- Admin-only aggregates keep test/live payments separate, sum actual EUR amounts, and exclude refunded/disputed payments from amounts and averages. Subscription invoices are counted as purchases. Unknown source is always shown.
- Share links use fixed channels and a unique slug. The scan pages, Workers and ADR 0003 are unchanged.

## Consequences
The report is not complete visitor data: the source of a purchase may be unknown and not all people consent. Google Analytics must be configured after merge; Enhanced measurement history events must be disabled. The migration is applied on staging before merge.
