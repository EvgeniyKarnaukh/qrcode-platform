# Modules

Each folder is one module with a hard boundary. See `docs/adr/0001-modular-architecture.md`.

Rules (enforced by ESLint where possible):

1. Other code imports a module only through its public entry: `@/modules/<name>` (pure, safe anywhere, including the Cloudflare Worker) or `@/modules/<name>/server` (server-only code: database, Stripe, email).
2. Inside a module: `domain/` (pure logic and types, no framework imports), `server/`, `ui/`, tests next to the code as `*.test.ts`. Keep folders one level deep, so relative imports never climb above the module root.
3. A module changes only its own tables, through its own migrations. It reads other modules' data only through their public API.
4. Access to paid features is decided by `entitlements` only (phase 3); modules ask it "may this user do X", they never check a plan themselves.
5. Internal imports use relative paths with the `.ts` extension so the Node test runner and the Worker bundler resolve them without aliases.

| Module | Phase | Status |
| --- | --- | --- |
| core | 0 | Result, env, Supabase service client |
| redirect | 0–1 | domain rules + tests |
| codes | 1 | validation, storage (Supabase), edge sync on every write |
| qr-render | 1 | free static payloads (Wi-Fi, vCard, WhatsApp), matrix, SVG, styles (shapes, colours, logo, frame) + decode tests |
| auth | 1 | one-time email link (Supabase Auth), accounts for guest buyers |
| billing | 1, 3 | Stripe Checkout €29 single code and packs of 10 (€199) / 50 (€690), code credits ledger, webhook, refunds/disputes; subscriptions Business/Agency, billing portal, included codes (ADR 0009); cancelling a contract within 14 days with a refund (ADR 0016) |
| bulk | 1 | many codes from credits: pasted list or CSV of up to 1,000 rows, ZIP export (SVG, PNG, CSV) with a PDF report for the customer |
| marketing | 1 | waitlist for subscriptions and packs not on sale yet |
| portability | 1 | export of codes and orders as CSV/JSON (codex rule 5) |
| safety | 1 | Google link checks, abuse reports (24 h), pause/restore log, daily recheck (ADR 0007) |
| admin | 1 | /admin overview and read-only lists; changes codes only through safety |
| analytics | 1 | scan counts by day/country/device (ADR 0008), stats page, weekly digest |
| reviews | 1 | review invitations through Trustpilot, once per customer, a week after paying (ADR 0017), behind `TRUSTPILOT_AFS_EMAIL` |
| notifications | 1 | branded email blocks, Resend sender, PNG for emails, Supabase sign-in templates |
| ui | 1 | planned |
| migration | 2 | planned |
| entitlements | 3 | plans free/business/agency, features and limits, overrides in `plan_limits` (ADR 0009) |
| workspaces | 3 | team members with roles, agency clients (code labels), code transfers between accounts (ADR 0010) |
| api | 3 | public API v1: account keys, daily limit, codes and scans endpoints, daily scan webhooks (ADR 0011) |
| domains | 5 | customers' own domains for short links: connect, check, disconnect (ADR 0015), behind `CUSTOM_DOMAINS_TARGET` |
| white-label | 5 | planned |
| consent | 1 | Cookie choices and Google consent state |
| i18n | 1 | languages, URL prefixes, message catalogs, formatting (ADR 0005) |
| files | 1 | uploaded logos in Cloudflare R2 with a copy in the database (ADR 0013) |
| pages | 1 | public content, private settings and scanned pages (ADR 0018) |
| connections | 3 | encrypted integrations and request delivery queue (ADR 0020) |
| gs1 | 6 | GS1 Digital Link addresses: GTIN check, batch, serial, expiry; tested against the validator published by GS1 |
