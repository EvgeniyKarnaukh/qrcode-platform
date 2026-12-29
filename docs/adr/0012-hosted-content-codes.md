# ADR 0012: Paid codes of every type open a hosted page

Status: accepted · 2026-12-21

## Context
The free generator makes static codes of 9 types (link, Wi-Fi, contact, WhatsApp, text, email,
phone, SMS, location). Static codes can never change after printing. Buyers asked for the same types
as permanent, editable codes, and competitors sell them. A printed code must keep encoding
`https://ltqr.net/<SLUG>` (ADR 0004), so the content cannot be inside the picture.

## Decision
- A paid non-link code stores **the same text a static code would hold** (`WIFI:…`, `BEGIN:VCARD…`,
  `mailto:…`, `tel:…`, `SMSTO:…`, a `wa.me` or Google Maps link, or plain text) in `codes.destination`
  with its `content_type`. One set of builders (qr-render) writes it for free and paid codes alike;
  `modules/codes.hostedContentFor` reads it back. No new column, no new table.
- Scanning: the redirect rule is unchanged (ADR 0003): non-link codes resolve to `content`; the Worker
  counts the scan and passes it to `/qr/<slug>`, which renders a one-screen page (Wi-Fi with copy
  buttons, contact with "Save contact" `.vcf`, text, email/phone/SMS buttons). WhatsApp and location
  codes go straight to their HTTPS links (302). The page has no tracking, a strict CSP (one hashed
  inline script for the copy button), `noindex` and a "Report this code" link.
- The app route does not count content scans: the Worker already counted them, so nothing is counted
  twice. Content scans that miss KV are not counted (rare; KV is refilled on that request).
- Creating and editing reuse the free generator's form (`TypeForm`); the server rebuilds the text from
  the posted fields with the same builders, caps it at 2,048 characters and screens a contact's
  website with Google Web Risk (ADR 0007). A code keeps its kind: a link stays a link, a hosted-page
  code keeps a hosted page. The only exception (C-39) is URL ↔ page: the slug and design are unchanged, the old URL and page content are retained, and any new URL is screened.
- Purchase emails and the done page name the kind instead of showing raw content (a Wi-Fi password
  never appears in an email).

- 2026-12-28: while the owner's plan includes `white_label` (Agency), the line with our name at the
  foot of the page is left out. The "Report this code" link always stays. When the plan ends the line
  comes back; the page itself never depends on the plan (ADR 0003).

## Consequences
- The hosted page is English for now (the scanner's language is unknown); localising it by
  `Accept-Language` is a later step.
- The API (ADR 0011) creates link codes only; hosted types through the API come later if asked for.
