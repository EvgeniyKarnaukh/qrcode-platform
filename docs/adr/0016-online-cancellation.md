# ADR 0016: Cancelling a contract on the site

Status: accepted · 2026-12-27 (founder: the look, and "count days and codes")

## Context
Since 30 June 2026 the Irish Consumer Rights Act 2022, s. 115A, asks for an online function to cancel a
contract while the 14-day right to cancel runs: a clear button, a short statement, a second button that
confirms, and an acknowledgement at once with the date and time. Until now a 14-day refund was by email only.
The Terms also charged only for the days used, so a buyer could make all 24 codes of a yearly plan, cancel
and pay about €3 for codes that work for life.

## Decision
- **Where:** "Cancel contract here" is on the page of the plan (`/dashboard/plan`) and on the receipt of a
  pack. `/cancel`, linked at the bottom of every page, works without signing in.
- **What the buyer pays:** a pack, the share of codes made; a plan, the larger of two shares: days, or
  included codes made. A single code has no right to cancel after delivery, so it has no button. The rule is
  in `modules/billing/domain/cancellation.ts`, and Terms section 5 has the same example as its test.
- **The amount shown is the amount returned.** If a code was made or a day passed meanwhile, nothing happens
  and the new amount is shown.
- **Order:** `billing_start_withdrawal` saves the statement and removes unused credits in one transaction,
  under the same lock as making codes. Then the plan ends at Stripe, the money goes back, the email is sent.
  Each step can be repeated safely; the daily job `/api/cron/cancellations` finishes what was interrupted.
- **Without signing in** the statement is accepted and confirmed at once, but an admin acts on it at
  `/admin/cancellations`: anyone can type someone else's email. The time of the statement counts, not the
  time of the answer. The page never says whether an email has an account.
- **Everyone gets the button**, companies too: we do not ask who is a consumer.
- After 14 days the same button ends a plan with its paid period, without a refund. It can be kept again.
- **Codes keep working in every case (ADR 0003):** the refund is always partial for a used contract, and
  an unused contract has no codes.

## Consequences
- An admin must look at requests: money is due within 14 days of the statement. The admin start page counts them.
- The plan row of the account menu opens our page, and Stripe's portal is one step further, for changing the
  plan and the card.
- Table `cancellations` is readable by the server only and is kept as long as purchase records.
