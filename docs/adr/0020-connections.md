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

## C-42 addendum (2026-12-30): direct CRM connections

- OAuth authorization codes are exchanged server-side, with a fixed SITE_URL callback, hashed single-use state and a separate hashed cookie binding, scoped to the signed-in user, current account and provider. Expiry is ten minutes; Zoho additionally uses S256 PKCE and a closed regional allowlist. OAuth state is service-only.
- A per-connection 90-second database lease in existing private config serializes network operations including refresh, send, tests and disconnect across instances. Token rotation is persisted with the lease and prior encrypted value as fences; each network request has a ten-second total timeout. Unknown or invalid provider responses are reduced to our own fixed reason codes.
- HubSpot, Pipedrive and Zoho look up email before creating any contact/lead, then append a note with page source. They never update existing contact fields. No phone search. Pipedrive exact email search is the explicitly approved exception to the no-visitor-data-in-URLs rule: raw server-to-server HTTPS request, no redirect, no Next fetch instrumentation, no URL or upstream error logging. Zoho queries via POST COQL. Tokens are never URL parameters.
- Salesforce Web-to-Lead is a form handover only: no OAuth, lookups or confirmed receipt; one form per delivery attempt. Display “Handed over”, never “received”. Provider-side duplicate rules apply. External APIs cannot guarantee exactly-once notes if a response or our database acknowledgement is lost; C-41's durable retry semantics remain.
- Every provider is individually hidden until its settings are present. No calls to real CRM services in tests. No changes to paid-code resolution or checkout.

## C-43 addendum (2026-12-31): owner calendar booking

- One current OAuth calendar per account, S256 PKCE, account/user/provider-bound one-use state, encrypted token envelope and per-provider tester gates. Working hours, service durations, notice, booking horizon and IANA zone are private settings.
- Google reads owned calendar names and free/busy intervals only; Microsoft reads calendar views with only start/end/showAs. Only our own event IDs can be found/removed. Google deterministic ID and Graph transactionId/extended property enable cleanup after ambiguous creation. No guests or invitations.
- The pure slot calculator projects wall times into UTC across clock changes. Cache busy intervals for at most 60s, always recheck after holding. A database lease and partial GiST exclusion on provider/calendar and padded UTC range protect competing visits. Hold, check, create, fenced book. The ten-minute job checks for and removes an orphan before releasing stale holds.
- Cancellation uses an opaque signed token, only its digest is stored. Links survive plan expiry while connection lives. Calendar-side move/delete frees original interval without notifying visitor. All new tables are private, retention is bounded. External links and scan resolution unchanged.
- Google revocation is app-scoped; Microsoft has no equivalent delegated endpoint. Delete our encrypted grant instead of revoking all Microsoft sessions. Confirm legal wording before public rollout.
