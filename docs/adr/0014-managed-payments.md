# ADR 0014: Link sells card purchases, through Stripe Managed Payments

Status: accepted (founder, 2026-12-22), test mode. Switching it on in live mode needs the founder's explicit yes.

## Context
We charged 23 % Irish VAT to every buyer. Selling to consumers in other EU countries above €10,000 a year
needs OSS returns, and the UK, USA and others need their own registrations. A small company cannot do that
before the ads start.

## Decision
- **Stripe Managed Payments** for codes, packs and plans bought by card. Link, a Stripe service, is the seller
  of record: it adds the buyer's tax, pays it in 80+ countries including the UK, and sends the receipt and the
  invoice. It costs 3.5 % on top of card fees. Prices stay tax inclusive, so the buyer still pays €29.
- **Bank transfer invoices stay ours**, with our VAT invoice (C-14).
- **A switch, `STRIPE_MANAGED_PAYMENTS`, off by default.** Without Stripe's approval the ordinary checkout
  goes on as before. There is no automatic fallback: a silent change of seller changes who owes the tax.
- **The seller is stored per order** (`orders.seller`), read from the finished session and not from the switch.
  An order sold by Link never gets a receipt number of ours; the database refuses it. The dashboard links to
  Link's invoice instead, asked fresh from Stripe because those links expire.
- **A full refund still stops the code**, whoever made it (ADR 0003 unchanged). Link refunds within 60 days if a
  product was not received, not as described, broken, or the payment was not authorised; not for a change of
  mind. We ask Stripe to consult us first, and the email, FAQ, Terms and refund policy all say what a refund does.
- **Deleted Link data:** Stripe cancels the plan and wipes its objects. We end our subscription row by id even
  if our tag is gone. Codes and credits belong to our account, not to a Stripe customer, so they stay.
- **An inquiry that closes without a chargeback** (`warning_closed`) now restores the code, as a won dispute does.

## Consequences
- Checkout has no text of ours by the pay button. The buyer consents to immediate delivery on our page (stored
  in the session metadata, as before), and the purchase email confirms it in writing.
- Every product needs an eligible tax code: `txcd_10103001`, SaaS for business use.
- Card payments are not possible from China, Cuba, Iran, Kosovo, North Korea, Russia, Syria, Ascension Island
  and Tristan da Cunha. The FAQ says so.
- Where Stripe does not handle the tax (for example Brazil, United Arab Emirates), we stay responsible: no ads there.
- Existing subscriptions cannot be moved. There are none in live mode.
