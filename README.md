# qrcode-platform

New platform for qrcodeforfree.com: free static QR codes and paid dynamic codes that never stop working.
Plan: phases 0–6 (skeleton → core at plan prices → migration and domain switch → subscriptions → agencies → custom domains/API → GS1).

## Stack
Next.js 16 on Vercel · Supabase (data, auth) · Stripe · Resend · Cloudflare (DNS, `/qr/*` redirects via Workers + KV, scan queue, R2 files).

## Layout
| Path | What |
| --- | --- |
| `app/` | Next.js routes, thin |
| `modules/` | Feature modules with public APIs, see `modules/README.md` |
| `workers/redirect/` | Cloudflare Worker for `/qr/<slug>` |
| `supabase/migrations/` | Database migrations |
| `docs/adr/` | Architecture decisions |

## Develop
```bash
corepack enable
pnpm install
cp .env.example .env.local   # fill with staging values
pnpm dev
pnpm check                   # typecheck + lint + tests, same as CI
```

## Workflow
Every change goes through a pull request with a Vercel preview. CI must be green. Nothing reaches production without the founder's approval.
