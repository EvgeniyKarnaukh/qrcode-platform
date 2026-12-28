# End-to-end tests

`permanent-code.spec.ts` walks the core promise: buy → download (PNG decoded like a phone camera) → scan →
sign in by email link → change the link → archive → refund. CI runs it on every PR (`.github/workflows/e2e.yml`)
against a local Supabase (`supabase start`, applies `supabase/migrations`) and `fake-stripe.mjs`, then Lighthouse.

Which tests a pull request runs is decided by `scripts/e2e-scope.mjs` (founder's decision, 28 Dec 2026): a
change that only touches the look of pages runs the tests of those pages plus a baseline (accessibility, links,
languages, long text, footer, consent). Payment, sign-in, redirects, data, dependencies, test tooling, a path the
script does not know, more than 25 changed files, the label `full-e2e`, and every push to `main` run everything.
When a new spec covers a page, add it to the script's `AREAS` so short runs include it.

Run locally (needs Docker):

```sh
supabase start
supabase status -o env   # copy API_URL, ANON_KEY, SERVICE_ROLE_KEY into the variables below
export NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=… SUPABASE_SECRET_KEY=…
export STRIPE_SECRET_KEY=sk_test_e2e_fake STRIPE_WEBHOOK_SECRET=whsec_e2e STRIPE_API_BASE=http://localhost:12111 CRON_SECRET=e2e
pnpm exec playwright test
```

Selectors use `data-testid` and form field names, never visible text, so the tests keep working when pages are
translated. Set `E2E_LOCALE=de` to run them on a localized path.
