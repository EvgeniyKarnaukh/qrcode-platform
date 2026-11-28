# ADR 0002: Scans are served by Cloudflare Workers + KV

Status: accepted · 2026-11-28 (founder decision)

## Context
The promise "Your QR code will never stop working" must hold even when Vercel or Supabase is down.

## Decision
- Supabase is the source of truth for codes. Vercel hosts the site. Cloudflare holds DNS, the redirect layer, scan queue and R2 files.
- `workers/redirect` serves `/qr/<slug>`: it reads `code:<slug>` from KV and answers 302 at the edge. The decision itself is `resolveRedirect` from `modules/redirect`, shared with the app.
- On a KV miss the Worker passes the request to the app, which reads Supabase and refills KV.
- Every write of a code in the app updates Supabase first, then KV through the Cloudflare API; failures go to a retry queue, and a daily reconciliation compares Supabase and KV.
- Scans go to a Cloudflare Queue from `waitUntil`, so a queue failure never delays or breaks a redirect. A consumer writes them to Supabase in batches.

## Consequences
A destination change reaches all edge locations in about a minute (KV propagation); the dashboard says so. Data lives in two places, so reconciliation is mandatory, not optional.
