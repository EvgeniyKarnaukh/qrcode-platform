# ADR 0009: Subscriptions unlock tools, never codes

Status: accepted · 2026-12-20

## Context
The plan sells Business (€29/month, €290/year) and Agency (€99/month, €990/year) next to one-time codes
(€29) and packs (10 for €199, 50 for €690). The promise (ADR 0003) says a paid code never stops because a
customer stops paying. The old site broke this: cancelling a subscription archived every code. Features of
the plans (brand kit, team, clients, API…) are built by different tasks and must not each re-invent
"is this user on Business?".

## Decision
- **Billing stores facts, entitlements decides.** `modules/billing` copies Stripe subscriptions into
  `subscriptions` (always re-reading Stripe, so out-of-order events cannot leave a stale status).
  `modules/entitlements` turns that into a plan (`free`, `business`, `agency`) and a set of features and
  limits. Every feature asks `getEntitlements(userId)` + `can(…)` / `limitOf(…)`; nothing else reads a plan.
- **Tools on** while Stripe says `active`, `trialing` or `past_due` (Stripe is still retrying the card).
  Anything else is `free`. Codes are not part of this decision at all: no subscription event, status or
  table touches `codes`.
- **Included codes are credits.** Each paid first invoice and renewal adds `includedCodesPerMonth × months`
  credits (a yearly invoice adds 12 months at once) to `credit_ledger`, tied to a `subscription_invoices`
  row. They never expire and stay after cancelling, like pack credits. A plan change that restarts the
  billing period (monthly → yearly) adds the new period's codes; a plain proration adds none, and the new
  plan's codes come with the next renewal. A €0 invoice (100 % coupon) adds none, since nothing could be
  taken back from it. A code made from such a credit is a permanent
  code like any other.
  The plan, the period and the change of period are read from the invoice's own lines, not from the subscription, which may
  have moved on when a late event arrives.
- **Refunds and chargebacks** follow the pack rule: a full refund or a chargeback of an invoice removes its
  unused credits and stops only the codes made from that invoice's credits; a won chargeback restores both.
  The event only names the payment: whether it is paid, refunded or disputed is asked from Stripe at that moment, and again
  after the change (`billing/server/settlement.ts`), so late, repeated and reordered events all end in the same state.
- **Limits are configurable without a deploy.** Defaults live in `modules/entitlements/domain/plans.ts`;
  rows in `plan_limits` override them key by key. Bad values are ignored, so a typo can never lock anyone out.
  Included codes: Business 2, Agency 10 per month (founder's decision, 2026-12-20).
- **One subscription per account.** A user with an open subscription who starts checkout again is sent to
  the Stripe billing portal, where plan and period changes, card updates, invoices and one-click cancel live.
- **Guests may subscribe**; the account is made from the email they pay with, as for codes. If the form
  passes the guest's email and that account already subscribes, they go to the portal. A guest who types a
  different email at Stripe can still open a second subscription; Stripe refunds handle that rare case.
- Prices are found by lookup key `ltqr_<plan>_<period>_eur`. Multi-currency is done in Stripe with
  `currency_options` on those prices; Checkout picks the customer's currency, so the code needs no change.

## Consequences
- The webhook must receive `customer.subscription.*` and `invoice.paid` (Stripe dashboard).
- The portal configuration (allowed plan switches, cancel at period end) lives in Stripe; an optional
  `STRIPE_PORTAL_CONFIGURATION_ID` picks a non-default one.
- Partner (from €299/month) is sold by contract, not through Checkout, and is out of scope here.
