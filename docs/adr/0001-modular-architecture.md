# ADR 0001: One Next.js app, split into modules

Status: accepted · 2026-11-28

## Context
The old site (`qrcodeforfree.com` repo) kept logic flat in `lib/` and `app/`, so every change touched neighbouring code. The business plan needs many features over 2027 (subscriptions, agencies, custom domains, API, GS1) built by two part-time founders with Claude threads.

## Decision
- One Next.js app in this repo and one Vercel project. No monorepo of packages yet; the only extra package is the Cloudflare Worker in `workers/redirect`.
- Feature code lives in `modules/<name>/` with a public entry `index.ts` (pure, runs anywhere) and optional `server.ts` (server-only).
- `app/` routes are thin: they compose modules and hold no business logic.
- ESLint (`no-restricted-imports`) blocks deep imports into another module and relative imports that leave a module.
- Tariff access is decided only by the `entitlements` module (phase 3).

## Consequences
Modules can be rewritten one at a time without touching the rest. A module can later move into its own package with no import changes for its callers.
