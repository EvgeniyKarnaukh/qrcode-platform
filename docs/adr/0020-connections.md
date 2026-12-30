# ADR 0020: Account connections and booking by link

Status: proposed · 2026-12-30 (C-41)

## Context
Business and Agency can deliver page requests to the tools they already use, without changing printed codes or embedding third-party scripts.

## Decision
- Private booking settings live in the account-scoped `page_settings` row, saved atomically with the page version and optional form. A transfer invalidates these settings. Booking requires the entitlement and a configured connections key; optional tools never affect resolution.
- An approved HTTPS booking link is screened on save and included in daily safety checks. The public renderer places it before the main link and does not embed it.
- Store webhook addresses (which may themselves contain credentials) and signing keys together in an AES-256-GCM envelope, versioned and authenticated against the connection's UUID. Never serialize the encrypted record or destination to dashboard HTML.
- C-40 already uses `page_deliveries` for email, with a different primary key. Keep that table intact; the CRM queue is `page_connection_deliveries`. A trigger atomically enqueues non-spam requests for account connections; deletion cascades. Use a compare-and-set claim before sending, same idempotency key across attempts, no follow of redirects, 10-second network timeout; DNS is resolved and a public IPv4 address pinned to the TLS request. IPv6-only receivers are not supported in this version.
- Delivery starts after the visitor response, and the ten-minute cron retries at 10, 60, 360 and 1440 minutes after successive unsuccessful attempts. Leases protect concurrent workers; the receiver must deduplicate idempotency keys after a worker crash. 401 breaks the connection until a successful test. A daily alert reservation prevents repeated notices. Entitlements are checked before sending.
- All new tables are service-only with RLS and no browser grants. Account authorization is checked on every settings action; request retries require requests.manage and current entitlement.

## Consequences
Configure `CONNECTIONS_KEY` (32 bytes, standard base64) through Vercel, not source. Keep a safe backup of the key; changing it without migration makes old envelopes unreadable. Apply the migration on staging before merge. Turning off the flag/key hides the feature and stops webhooks, but the code and page continue to resolve. Before launch the new migration can be reversed by dropping its trigger, functions and tables; after launch preserve its data and disable the key instead.
