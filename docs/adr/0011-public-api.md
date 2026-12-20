# ADR 0011: Public API v1: account keys, daily limit, code operations, daily scan webhooks

Status: accepted · 2026-12-21

## Context
Agency (€99/month) includes the API with 10,000 requests a day (ADR 0009). Agencies want to make and
update codes from their own tools and pull scan numbers into their reports. The API must not open a
way around the promise (ADR 0003), the link screening (ADR 0007) or credits.

## Decision
- **Keys belong to the account** (the paying user, ADR 0010), are made by the owner or an admin
  (`api.manage`), look like `ltqr_sk_<43 chars>`, and only their SHA-256 is stored; the full key is
  shown once. Up to 10 active keys; revoking is immediate.
- **Every request** is checked in this order: key → the account still has the `api` feature →
  daily limit `apiRequestsPerDay`, counted atomically in `api_usage` by `api_take_request` before the
  request runs (UTC days). When the plan ends, keys stop working; codes do not.
- **Endpoints** (`/api/v1`): `GET /account`, `GET|POST /codes`, `GET|PATCH /codes/{id}`,
  `GET /codes/{id}/scans`, plus `/openapi.json`. JSON errors `{ error: { code, message } }`.
  Lists are cursor-paged (created_at, id).
- **The API cannot stop a code.** PATCH changes only destination, name and archived; there is no
  delete. Creation spends credits through `modules/bulk.createCodesFromCredits` (all or nothing) and
  every link goes through `getDestinationIssue` + `screenDestination`. All writes go through
  `modules/codes` (`syncEdge`).
- **Scan webhooks are daily**, not per scan: scans are stored only as daily counters (ADR 0008), so
  a `scans.daily` event with yesterday's scans per code is posted after 01:30 UTC (Vercel cron
  `/api/cron/api-webhooks`). Signed like Stripe: `Ltqr-Signature: t=…,v1=HMAC-SHA256(secret, "t.body")`.
  HTTPS on a public host name only (no IP literals, local names or custom ports), no redirects
  followed, 10 s timeout. Each day is claimed in the database before it is sent (no double sends
  from overlapping runs); missed days are caught up, at most a week back. Seven failed days in a row
  switch the endpoint off.
- **POST /codes takes an `Idempotency-Key`**: a retry with the same key returns the same codes and
  spends nothing again.
- **Keys belong to the account, not to the person who made them.** Removing a team member does not
  revoke keys they created; the owner sees every key (name, prefix, last use) and revokes it there.

## Consequences
- DNS that points a public name at a private address is not blocked (Vercel functions have no
  private network to reach); revisit if we ever run in a private network.
- Per-scan webhooks would need a new event path from the scan Worker; not before demand.
- The docs page `/developers` and the dashboard page `/dashboard/api` ship with this ADR.
