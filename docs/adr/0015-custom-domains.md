# ADR 0015: Customers' own domains for short links

Status: accepted · 2026-12-22 (founder: launch it together with everything else)

## Context
Business and Agency include "your own domain on your codes". A printed code would then carry
`HTTPS://GO.BRAND.COM/<SLUG>` instead of `HTTPS://LTQR.NET/<SLUG>`. That address depends on a domain
we do not control, so it must not weaken the promise (ADR 0003) for anyone who does not choose it.

## Decision
- **ltqr.net stays the default and always works for every code**, own domain or not. An own domain is a
  second address, chosen by the customer per code or for all codes, after a plain warning.
- Cloudflare for SaaS brings customer domains into the ltqr.net zone; the redirect Worker answers through
  the zone route `*/*`. The setup script creates that route, not `wrangler deploy`, so a missing permission
  cannot hold back the Worker behind ltqr.net. The route also catches other names in the zone: the Worker
  passes them on to their own server unchanged. 100 hostnames are free, then $0.10 per month each. Subdomains only (`go.brand.com`):
  a bare domain needs a Cloudflare Enterprise add-on.
- **One DNS record connects and proves a domain:** `go.brand.com CNAME <token>.customers.ltqr.net`. The
  token belongs to one account, so typing someone's domain reserves nothing and their record cannot be
  claimed by another account. We ask Cloudflare for a certificate only after we see the record.
- A domain is `active` only after a real HTTPS request to it reached our Worker (`/__health`).
- **A code opens on a domain** only if the domain's account owns the code, or the code itself was given that
  address now or earlier (`codes.link_host`, `past_link_hosts`). Otherwise a stranger's link could borrow a
  brand's name. A code transferred to another account keeps its printed address.
- The Worker reads `host:<domain>` and `code:<slug>` from KV. If KV does not say yes, it never refuses: the
  app decides from the database. A customer domain never shows our website.
- Ending the subscription changes nothing for connected domains; it only stops adding new ones. Going back
  to ltqr.net and disconnecting work on every plan.
- A domain cannot be disconnected while a code shows it. After disconnecting, codes stop answering on it, so
  a later owner of that name never serves someone else's codes.
- Daily check: when a connected domain stops answering, the owner gets one email and a red status. If every
  domain fails at once it is our fault: we get the alert, customers get no email.

## Switch
- App: `CUSTOM_DOMAINS_TARGET=customers.ltqr.net` in Vercel, then redeploy. Without it nobody can connect a
  domain and /pricing says "coming". Domains already connected keep working.
- Worker: `CUSTOM_DOMAINS=on` in `workers/redirect/wrangler.jsonc`. It only concerns hosts other than our own;
  requests to ltqr.net take the same path as before.

## Setup (founder)
1. Cloudflare → ltqr.net → SSL/TLS → Custom Hostnames → Enable (asks for a card).
2. Token `qrcode-platform-ci`: for ltqr.net it needs Zone → DNS → Edit, Zone → Workers Routes → Edit,
   Zone → SSL and Certificates → Edit and Zone → Zone → Read. If one is missing, only the own-domain step
   warns; the Worker still deploys.
3. GitHub → Actions → Deploy redirect and scan workers → production. This also runs
   `scripts/custom-domains-setup.mjs` (DNS records, route and fallback origin).
4. Vercel: `CUSTOM_DOMAINS_TARGET`, redeploy.

## Consequences
- If a customer loses their domain or deletes the record, codes printed with it stop opening there and we
  cannot fix it. The page says so before they connect, and ltqr.net keeps working.
- Changing the address of many codes writes each one to KV. On the free Workers plan (1,000 writes a day)
  the rest waits in the retry queue; codes open either way.
- A CAA record that forbids our certificate authority keeps a domain in "making the certificate".
