# ADR 0006: Keeping the edge copy honest, and proving it

Status: accepted · 2026-11-29

## Context
Scans are answered by the Cloudflare Worker from KV (ADR 0002). Supabase is the source of truth. If a KV write is lost,
a changed link keeps opening the old destination, or a new code depends on the app being up. "Works forever" needs
every layer to repair itself and to tell a human when it cannot.

## Decision
1. **Every write** (`codes/server/edge-jobs.ts → syncEdge`): KV bulk write with 3 inline attempts (0 / 250 / 1000 ms) on
   network errors, 408, 429 and 5xx. After a success the code is re-read; if Supabase moved on meanwhile, the newer
   version is written, so racing edits never leave KV behind. The retry queue and the reconciliation write through the
   same function (`publishLatest`), so an old copy they read earlier never stays over a newer one.
2. **Retry queue**: what still fails goes to `code_edge_sync_queue`. The Worker's cron (every 10 minutes) calls
   `/api/cron/edge-sync?job=retry`, which writes the *current* Supabase version. Backoff 1, 2, 4 … minutes, capped at
   6 hours; an item is never dropped. 5 failed tries email ops.
3. **Daily reconciliation**: Vercel Cron (03:17 UTC) and the Worker (03:47 UTC, backup) call `?job=reconcile`. It lists
   every KV key with its metadata (`updatedAt`, `status`, written with each record) and rewrites any code that is
   missing, stale or has a different status. KV keys with no code in Supabase are reported, never deleted. Any drift
   emails ops. A successful run stamps `health:edge` in KV.
4. **Outage is not "not found"**: the app fallback answers 503 + `Retry-After` when Supabase fails, never 404.
5. **Health**: `GET /api/health` (app: database, retry queue age < 60 min, reconciliation < 26 h and ok) and
   `GET ltqr.net/__health` (Worker + KV, independent of the app). Free uptime monitors watch both.
6. **Proof in CI**: Playwright runs buy → download (decode PNG) → scan → sign in → edit → archive → refund against
   local Supabase and a fake Stripe on every PR; Lighthouse gates the key pages.

All of this runs on free tiers: Cloudflare cron triggers, Vercel Hobby daily cron, GitHub Actions, Resend free.

## Consequences
- Ops email needs `RESEND_API_KEY` and `OPS_ALERT_EMAIL` in Vercel; without them alerts only go to logs.
- `CRON_SECRET` must be the same in Vercel and in the production Worker (`wrangler secret put CRON_SECRET`).
- Staging Worker deploys itself on merge; production stays a manual action.
