# ADR 0007: Unsafe links and abuse reports

Status: accepted · 2026-11-30

## Context
Our short links redirect instantly. If a code opens a phishing or malware page, people get hurt and
our domain lands on blocklists, which would break every honest customer's printed codes. Codex rule 1
says a paid code never stops, with one exception: abuse (ADR 0003, status `blocked`).

## Decision
1. **HTTPS only** for dynamic codes. `http://` destinations and links with `user@` before the host
   (`https://bank.ie@evil.example`) are rejected. Free static codes may still encode `http://`.
2. **Google check before every save** (create, change link, bulk): Google Cloud **Web Risk**
   `uris:search` (`WEB_RISK_API_KEY`; licensed for commercial use, first 100k lookups a month free).
   Safe Browsing v4 (`SAFE_BROWSING_API_KEY`) is a non-commercial fallback for previews only.
   A confirmed match blocks the save. If Google is down or no key is set, the save goes ahead and the
   result is logged; we never lose a sale to a Google outage.
3. **Daily recheck** (`/api/cron/safety`, 06:00 UTC, `CRON_SECRET`): a page that was safe can be hacked
   later. A code Google flags is paused at once, the owner and the admin are emailed.
4. **Reports**: `/report` (footer link on every page) takes the printed short link. Each report is
   checked with Google immediately; a confirmed match pauses the code at once. Otherwise a person
   decides within **24 hours** (`due_at`); the admin panel sorts by deadline and the daily email
   counts overdue reports. Rate limit: 5 reports per network per hour, honeypot field.
5. **Pause and restore** only through `modules/safety` (`pauseCode`, `restoreCode`). Only `active` and
   `archived` codes can be paused; restore returns the exact previous status. Every change is written to
   `moderation_actions` with who, why and a note. Refunds and disputes stay in billing. If the purchase was
   refunded or disputed during the pause, ending the pause leaves the code off for that reason: every place
   that turns a code on asks `applyFunding` in billing whether it is still paid for.
6. **Admin panel** `/admin`: members of `admin_members` only; everyone else gets a 404. Every page and
   every Server Action checks again.

## Consequences
- If the Cloudflare KV write fails during a pause, the Worker could keep redirecting: the admin sees a
  warning to retry. The KV-miss fallback and daily reconciliation also correct it.
- Pausing never deletes anything: the slug, the owner and the history stay.
