# Security review and load test, December 2026 (L-11)

Reviewer: Claude. Scope: database (staging Supabase `vktvqhzpdfmgztpvtphm`, which the live site also
uses until L-12), server actions, route handlers, public forms, secrets, dependencies, HTTP headers,
redirect Worker capacity.

## Database
- All 23 public tables have RLS enabled. Users can only **read** their own rows (13 SELECT policies);
  no table grants INSERT, UPDATE or DELETE to `anon` or `authenticated`. Every write goes through the
  server with the secret key. Tables with no policy (abuse reports, admin members, link checks,
  moderation, edge sync, idempotency, webhooks, waitlist, scan receipts) are server-only by design.
- Every `SECURITY DEFINER` function (billing, analytics, admin, API quota) is not executable by
  `anon` or `authenticated`.
- `api_keys` and `team_members` readable by their owner hold only hashes of keys and invite tokens.
- Supabase advisor: "leaked password protection" is off. Not relevant: sign-in is by one-time email
  link only, there are no passwords.

## Application
- Every server action that changes data resolves the signed-in user and account role first
  (`getCurrentUser` + `getAccountContext`); public actions are the report form (honeypot + 5/hour per
  hashed IP, auto-pause only when Google confirms the page unsafe), sign-in (Supabase OTP limits) and
  the waitlist.
- Sign-in `next` paths: only same-site paths (`safeNextPath`), checked again in `/auth/callback`.
- Cron routes need `Authorization: Bearer $CRON_SECRET` and refuse the call without it (401 or 404).
- Stripe webhook verifies the signature; only events newer than 15 minutes alert ops.
- API v1: hashed keys, per-account daily quota in the database, idempotency keys, webhook URLs
  limited to public HTTPS hosts.
- Only raw HTML on our pages: JSON-LD with `<` escaped. Hosted code pages escape all content and
  send a strict CSP.
- No secrets in the repository (pattern scan for Stripe, Resend, Supabase JWT, Google keys).
- `pnpm audit --prod`: no known vulnerabilities.

## Fixed in this change
- Baseline security headers on every response: HSTS (1 year, this host only), `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` with
  `frame-ancestors 'none'`, and a Permissions-Policy that turns off camera, microphone, geolocation
  and payment APIs. Before this, any page could be framed (clickjacking on dashboard buttons).

## Load test
- `scripts/load/redirect.js` (k6) + Actions workflow "Load test (staging)", manual only, against the
  staging Worker. It needs the repository variable `STAGING_REDIRECT_URL`.
- Hard-capped at 5,000 requests, with a user agent counted as a bot so no scan is queued: on the free Workers plan the 100,000 requests/day quota is
  shared with ltqr.net, so a big test could stop real redirects for the rest of the day. The full test
  (≥ 100,000 requests, p95 < 300 ms) runs after the switch to Workers Paid (planned 28–30 Dec).

## Known limits (accepted for launch)
- Webhook URL check is by host name; DNS rebinding to a private address is not blocked. Low impact:
  the call runs on Vercel, which has no private services of ours.
- Hosted code pages are served by the site, so they need the site to be up (link codes do not).
