# ADR 0006: Scan analytics without personal data

Status: accepted · 2026-11-30

## Context
The home page promises "Scan counts by day, country and device". The codex promises minimal data, and
ADR 0002/0003 promise that nothing may slow down or stop a redirect.

## Decision
- **Edge, after the response.** The redirect Worker answers the 302 first; `waitUntil` then reduces the
  request to `{codeId, day, country, device, os}` (`scanEventFrom` in `modules/analytics`) and sends it to
  the Cloudflare Queue `qrcode-scans`. A queue failure is swallowed. The IP address and the user agent never
  leave the Worker. Bots, link previews (WhatsApp, Slack, Facebook…), scripts and HEAD requests are not counted.
- **Separate consumer Worker** `qrcode-scans` (`workers/scans`). It reads batches of up to 100 and calls the
  Supabase function `analytics_record_scans` once per batch. On a database error the batch is retried with
  backoff (the queue keeps messages 24 h on the free plan). Keeping it separate means a bug or deploy of the
  counter can never touch redirects.
- **Only daily counters are stored**: `scan_daily (code_id, day, country, device, os, scans)`. No per-scan row,
  no IP, no cookie, no fingerprint, so no unique-visitor counts. Queue message ids sit in `scan_receipts` for
  3 days so a redelivered batch is not counted twice.
- **Owner switch per code**: `codes.analytics_enabled`. Off → the KV record carries `analytics: false`, the
  Worker sends nothing, and the database function refuses to count the code even from a stale edge record.
  An unexpected value of this field never rejects a KV record: counting can never stop a redirect.
- **App fallback** (`/qr/<slug>` on Vercel, KV misses only) counts with `after()` through the same function.
- **Weekly digest**: Vercel Cron, Mondays 08:00 UTC → `/api/cron/weekly-digest` (Bearer `CRON_SECRET`).
  One email per owner whose codes had scans in the last two weeks, through Resend (`RESEND_API_KEY`).
  `last_sent_week` plus a Resend idempotency key stop double sends. One-click unsubscribe (RFC 8058), signed
  links, and an on/off switch on the stats page.
- Days are UTC everywhere for now; the stats page says so.

## Limits and costs
Workers Free includes 10,000 queue operations a day; one scan costs 3 (write, read, delete), so about
**3,300 counted scans a day** fit for free. Past that, sends fail silently: redirects keep working, counts
go missing. Before advertising starts (January 2027), or when scans pass ~2,000 a day, move the account to
Workers Paid ($5/month, 1 M operations a month included). This is a founder decision (spend).

## Consequences
Numbers are honest and reproducible (no sampling, no double counts) but coarse: per day, not per hour, and
no "unique scanners". Adding hourly data or regions later means a new column, not a new pipeline.
