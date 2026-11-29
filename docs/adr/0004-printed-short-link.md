# ADR 0004: Paid codes print https://ltqr.net/<slug>

Status: accepted · 2026-11-29 (founder chose ltqr.net)

## Decision
- A paid code encodes `SHORT_LINK_BASE/<slug>`. Production sets `SHORT_LINK_BASE=https://ltqr.net`; checkout refuses live payments while it is unset, because a printed address can never change.
- The Worker serves `/<slug>` only on hosts listed in `SHORT_HOSTS` (ltqr.net) and `/qr/<slug>` everywhere (old printed codes). Both read the same KV record.
- Previews leave `SHORT_LINK_BASE` empty, so test codes point at `<preview>/qr/<slug>`, served by `app/qr/[slug]`.

## Consequences
ltqr.net must be renewed for as long as any code exists: register it for 10 years with auto-renew.
