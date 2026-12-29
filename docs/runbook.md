# Runbook: incidents and checks

For whoever is on duty (today: Yevhen with Claude). Goal of every step: **printed codes keep
working** (ADR 0003). Fix the site second, everything else third.

## How we find out

| Signal | Where it comes from | Reaches |
| --- | --- | --- |
| Uptime monitor fails (site, `/api/health`, `ltqr.net/__health`, canary code) | Cloudflare monitor Worker `workers/monitor`, Cron every 5 min, 3 tries 20 s apart; state in KV `qrcode-monitor-state`, `GET /status` on its workers.dev address | our email once on DOWN and once on RECOVERED (Worker secrets `RESEND_API_KEY`, `OPS_ALERT_EMAIL`) |
| Same checks from outside Cloudflare, plus "monitor Worker ran in the last 30 min" | `.github/workflows/monitor.yml`, every 10 min, 3 tries 20 s apart | GitHub email on each failed run (to whoever last edited the workflow's schedule); our email once on DOWN and once on RECOVERED if `RESEND_API_KEY` + `OPS_ALERT_EMAIL` are GitHub secrets |
| KV write failed, queue stuck, nightly reconcile drift | `modules/codes/server/edge-jobs.ts` → `alertOps` | `OPS_ALERT_EMAIL` (Vercel env) |
| Stripe webhook handler failed | `app/api/stripe/webhook` → `alertOps`; Stripe also emails after repeated failures | `OPS_ALERT_EMAIL` |
| Abuse report, auto-pause, daily safety digest | `modules/safety` | `SAFETY_ALERT_EMAIL` |
| Runtime errors | Vercel → Logs / Observability (filter `[alert]`, `[stripe]`, `[api]`, `[workspaces]`) | look when alerted |

Set up once: repo variable `MONITOR_CANARY_SLUG` (a real paid code; the check only asks that it opens,
so its owner may change the link freely; a wrong link in KV is found by the nightly reconcile), and repo secrets
`RESEND_API_KEY`, `OPS_ALERT_EMAIL`. The workflow "Deploy monitor worker" copies them into the
monitor Worker on every change to `workers/monitor/**` (or run it by hand). A real outage usually
brings two emails (Worker and GitHub); only the GitHub one means Cloudflare itself may be the problem.
Limits: GitHub may start scheduled runs a few minutes late, and
pauses schedules after 60 days without commits; `/api/health` also fails when the nightly reconcile
is over 26 h old (a real problem, not an outage of codes).
A Stripe webhook failure alerts once per event (attempts in its first 15 minutes), not per retry.

## Review invitations (Trustpilot, ADR 0017)

- On: `TRUSTPILOT_AFS_EMAIL` in Vercel, then redeploy. Off: remove it and redeploy. The address is private: never commit it.
- `TRUSTPILOT_MONTHLY_LIMIT` (default 50, the free plan). Raise it only together with the Trustpilot plan.
- Someone writes "do not ask me": in Supabase run
  `update public.orders set review_ask = false where lower(email) = lower('<email>');` and the same for
  `public.subscriptions` by `user_id`.

## Severity

- **S1 – codes do not open** (ltqr.net down, wrong redirects, mass 410). Act now, any hour.
- **S2 – people cannot buy or sign in** (site down, checkout or webhook failing). Act within 1 hour.
- **S3 – degraded** (stats missing, emails late, API errors for one account). Same day.

## S1: printed codes do not open

1. Check `https://ltqr.net/__health` and a known code (`curl -sI https://ltqr.net/<slug>`).
2. **Worker error or bad deploy:** Cloudflare dashboard → Workers → `qrcode-redirect` → Deployments →
   *Rollback* to the previous version (or, with `CLOUDFLARE_API_TOKEN` set:
   `cd workers/redirect && pnpm exec wrangler rollback --env production`). Redirects need only KV,
   not Supabase or Vercel.
3. **KV record missing or stale:** the Worker sends misses to `lifetimeqrcode.com/qr/<slug>`, which
   answers from Supabase and refills KV. If many are wrong, run the reconcile job:
   `curl -H "Authorization: Bearer $CRON_SECRET" "https://lifetimeqrcode.com/api/cron/edge-sync?job=reconcile"`.
4. **Wrong 410s:** only `blocked`, `refunded`, `disputed` stop a code. Check `moderation_actions` and
   `orders` for that code; restore through `/admin` (safety module), never by editing `codes` by hand
   (it would skip `syncEdge`).
5. **DNS / domain:** Cloudflare → ltqr.net → DNS and Workers routes. The domain must stay on
   auto-renew (ADR 0004).

## S2: site, sign-in or payments

- **Site down:** Vercel → Deployments → promote the last good deployment (instant rollback). Codes keep
  working meanwhile (they do not need the site).
- **Supabase down:** status.supabase.com. Codes keep working from KV; sign-in, buying and edits fail.
  Nothing to do but wait and tell customers on support if it lasts.
### Payments

- Stripe → Developers → Webhooks → our endpoint → failed events → *Resend* after
  the fix (handling is idempotent). A paid customer without a code: the done page and the webhook both
  fulfil; resending the event is safe.
- **Refund or dispute not applied:** resend any `charge.refunded` or `charge.dispute.*` event of that payment. We read the
  payment's current state from Stripe, so an old event is as good as a new one.
- **Sign-in emails not arriving:** Resend → Logs; Supabase → Auth → SMTP settings (Resend SMTP).

## S3: degraded

- **Logo storage:** `/api/health` shows `"files": "database"` when R2 does not answer. Logos keep working from
  the database copy (ADR 0013). Check that the bucket in `R2_BUCKET` exists and that `CLOUDFLARE_API_TOKEN` has
  *Workers R2 Storage: Edit*. To stop using R2, empty `R2_BUCKET` in Vercel and redeploy. To copy everything
  again: `curl -H "Authorization: Bearer $CRON_SECRET" https://lifetimeqrcode.com/api/cron/files`.
- **Scan counts missing:** Cloudflare Queue `qrcode-scans` backlog and the `qrcode-scans` Worker logs.
  Over ~3,300 scans a day the free queue limit drops events (ADR 0008): move to Workers Paid.
- **API errors:** Vercel logs `[api]`; a customer over the daily limit gets 429 by design.
- **Webhooks to customers switched off:** they turn them on again in `/dashboard/api` (ADR 0011).

## After every S1/S2

Write 5 lines in `docs/incidents/YYYY-MM-DD.md`: what broke, when noticed, impact (codes affected?),
fix, what prevents a repeat. If a paid code failed for over 5 working days, the refund promise applies.

## Customer requests about money

- **Subscription withdrawal (consumer, within 14 days, Terms §5):** in Stripe refund the first invoice
  partially (amount minus the days used, pro rata), cancel the subscription now, then remove the unused
  included credits of that invoice with a `credit_ledger` row (`delta` = minus the unused count,
  `reason` = `subscription_refunded`, `subscription_invoice_id` set). A partial refund never stops a code.
- **Unused pack credits (consumer, within 14 days):** partial refund of the pack at its price per code
  for the unused credits, then the same kind of negative `credit_ledger` row with the pack `order_id`
  and `reason` = `pack_refunded`.
- **Fault refund of a plan period (refund policy):** partial refund that leaves the price of the codes
  made from that invoice, so they keep working. Never a full refund in that case.

## Stripe Managed Payments (ADR 0014)

- **Switch:** Vercel env `STRIPE_MANAGED_PAYMENTS=on`, then redeploy. To go back to the ordinary checkout,
  remove it and redeploy. Orders and plans already sold keep their seller; both kinds work side by side.
- **Before switching on in live mode:** Stripe has approved Managed Payments, and every live product has the
  tax code `txcd_10103001` (SaaS, business use). A product without an eligible code makes checkout fail.
- **The live account** is the separate Stripe account "Lifetime QR Code". Its products, prices (same `ltqr_*` lookup
  keys) and default billing portal exist since 2026-12-22. For live mode set in Vercel `STRIPE_SECRET_KEY` and
  `STRIPE_WEBHOOK_SECRET` from that account, and remove `STRIPE_PORTAL_CONFIGURATION_ID`: the old value belongs to
  the sandbox. The webhook endpoint is made on the day of the switch.
- **Refund question from Stripe by email:** answer within 48 hours, or Stripe may refund without us. A full
  refund stops the codes of that purchase, so first offer the customer a fix.
- **Customer data deleted by Link:** the plan ends, codes and credits stay. The buyer signs in as before.
- **Countries where Stripe does not handle the tax** (for example Brazil, United Arab Emirates): we stay
  responsible for it. Do not aim ads there.
- The refund steps above work the same for these purchases.

## Invoices paid by bank transfer

- `/admin/invoices`: issue an invoice, print it to PDF, send it. When the **full** amount is on the bank
  statement, "Mark paid and add credits": the customer gets the credits and the receipt email. Bank details
  come from the Vercel env `INVOICE_BANK_DETAILS` (one per line, or separated by `;`), never from the repo.
- A second click never credits twice. Who issued, marked paid or canceled, and when, is in
  `bank_invoices` and on the invoice page.
- **Refund, or an invoice marked paid by mistake:** send the money back at the bank, then use "Record a full
  refund" on the invoice page. As with a card refund (ADR 0003), unused credits go away and only the codes
  made from that invoice stop. If it is interrupted, run it again. For a partial refund record nothing: the
  codes keep working, but ask the accountant for a credit note for that part.
- Canceling an invoice or recording a full refund issues a credit note (`CN-…`). Print it from the invoice
  page and send it to the customer.

## Rotations and access

- Secrets live in Vercel env, GitHub secrets and Cloudflare; never in the repo. Rotating
  `CRON_SECRET`: change it in Vercel and GitHub, redeploy the site, then run Actions → "Deploy redirect
  and scan workers" → production (its "Set cron secret" step gives the Worker the new value).
- Accounts: Cloudflare, Vercel, Supabase, Stripe, Resend, GitHub belong to the founder; 2FA on all.

## Where the site's server code runs

Vercel Functions run in Dublin (`"regions": ["dub1"]` in `vercel.json`), next to the Supabase database in
Ireland (eu-west-1). Before 26 Dec 2026 they ran in Washington: one read took 114 ms at best and about
220 ms usually, against under 1 ms inside the database, and an account page needs up to six reads in a row.
Create the production database in eu-west-1 too, or move both together.

## Site builds

Vercel bills builds by machine size and time (whole minutes). The size is set in Vercel,
Settings, Build and Deployment, and only a team owner can change it. Use Standard (4 vCPU). Turbo (30 vCPU)
costs 7.5 times more per minute, and our build took under a minute there on 26 Dec 2026.

`scripts/skip-build.sh` skips a build when only `docs/`, `.github/` or `*.md` files changed since the last built
version of the branch. Such a deployment shows as "Canceled" in Vercel, which is expected. A new branch is always built once. The site then keeps
running the previous version. To apply a changed environment variable, redeploy the latest **Ready** deployment,
not a canceled one.
