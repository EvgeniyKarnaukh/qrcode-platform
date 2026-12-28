# ADR 0017: Review invitations through Trustpilot

Status: accepted · 2026-12-28 (founder asked to collect reviews automatically; free plan)

## Context
Trustpilot's free plan sends 50 automated invitations a month and allows no star rating or score on our site.
Its Automatic Feedback Service gives a private email address: an email there with the customer in a script
block makes Trustpilot write to them. Its rules ask to invite every customer in the same way, without rewards.
In Ireland (S.I. 336/2011, reg. 13) an email like this to a customer needs a simple way to say no when the
address is collected. No lawyer has reviewed this.

## Decision
- **Who:** everyone who paid for a code, a pack or a plan by card, once per email. Refunded and disputed
  purchases stay in: leaving out unhappy buyers would be a selection. Bank transfer invoices and changes made
  with credits show no question, so they are never asked.
- **Saying no:** a box above the payment button, never ticked for the buyer, never required. `review_ask` keeps
  the answer: null (not shown) is never asked, and one "no" counts for every purchase of that email.
- **When:** seven days after paying, by a daily job. Purchases over 45 days old are left alone.
- **How:** a separate email to Trustpilot with name, email and purchase reference only. A BCC of the purchase
  email would also hand over the code, the address and the VAT number.
- **Limit:** Trustpilot drops what is over the monthly limit without a word, so we count and the rest waits.
- **Live payments only,** in SQL, so that no test purchase can write to anyone.
- **No widget, stars or score** on the site.

## Consequences
- Off until `TRUSTPILOT_AFS_EMAIL` is set. In Trustpilot the sending time must be "immediately": we do the waiting.
- `review_invitations` keeps a hash of the email, not the email, so a deleted account leaves no address there.
- The invitation comes in the language of the Trustpilot template. A language per customer is not built: we
  could not read Trustpilot's documentation of that field.
