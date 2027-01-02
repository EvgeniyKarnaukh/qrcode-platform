# ADR 0018: A page behind a permanent code

Status: accepted · 2026-12-28 (founder's approved C-37–44 plan)

## Context
Customers may not have a website. They need a small, fast page, edited without changing
the printed short link. The page itself is included with every permanent code. Requests,
booking and connections will be Business and Agency tools.

## Decision
- Add `page` to the redirect record's existing content types. The resolution rules (ADR
  0003) are unchanged; an active or archived page opens as content. The old destination is
  retained but unused, so a later editor can switch the code back to the link.
- The public JSON document in `code_pages` belongs to the code, not to the account that
  made it. Private `page_settings` belongs to the originating account; future form and
  booking readers must verify it is still the owner. Deleting the account leaves the
  page and code intact, but removes private settings and clears the author reference.
- RLS is enabled, with no grants to the browser or anonymous roles. Only the server
  reads public content for an already-resolved code. The later editor must check
  permissions and screen every saved HTTPS button URL; code changes go through codes
  and edge sync as in ADR 0006.
- One pure renderer uses approved artwork, escaped text, localized interface words and
  server-side opening hours. No cookie, script, advertising or third-party assets.
  Missing rows use the code name and default art. A database outage is 503 (retry),
  never a false 404/410. An entitlement timeout does not stop the page.
- Link checks include working pages' main button, not any retained code destination.
  The original abuse block rules remain unchanged.
- The editor, uploads, forms and booking are deliberately not exposed in C-38. A plan
  ending will never turn off the public page, only its optional tools.

## Consequences
Deploy the new redirect Worker after merging C-38 and before merging C-39. Old Workers
fall back to the app for the new record, so a page still opens but the scan is not counted.
Apply the migration to staging before merging; after page codes exist, a rollback must
preserve the schema and the page route (ADR 0003).

## C-39: editing and images

A paid URL code and a page code can change into one another without changing the
printed address. The retained page and URL are not deleted. All other types remain
fixed. Saving page content uses the version from the editor and an account-checked
transaction; a stale version cannot overwrite a newer page. Browser-converted,
content-addressed JPEG/WebP images use the existing R2 bucket, with database storage
only where R2 is not configured. Cleanup claims and rechecks an unreferenced
image before deleting it, including references in retained pages.

## C-40: contact requests

Forms are opt-in, gated by `PAGE_FORMS=on` and the page_form entitlement; neither
the flag nor a plan change affects a printed code. Public submissions use an
absolute application-origin POST, with an optional hash-authorized first-party
script. A database transaction checks the current owner and form settings, deduplicates
signed stamps, and enforces rolling rate limits. Private delivery settings, requests,
and confirmation records never enter the redirect record. Requests remain with the
receiving account after a transfer; they expire after 24 months. Email uses a durable
retry queue and an explicit confirmation for addresses outside the account. The
production flag stays off until C-44.

## C-44: launch information

Permanent page landings use the same renderer as the actual hosted page for an
inert illustrative preview. Their CTA starts permanent-page creation; metadata,
sitemap and structured data are localized and describe the paid product, not a
free generator. Pricing lists optional tools by the shared entitlement and
their configured availability. Legal Part A is published before enabling forms;
direct CRM/calendar providers are not advertised in this launch.

## C-46: purposes and private payment links

Keep v1 and the original renderer branch for rows without a purpose. A purpose
save locks the code and writes the shared page, retained settings, derived form
and booking flags and content type atomically; the kept URL, slug and QR style
are unchanged. Switching the type invalidates the kept page version. Payment
links are account-scoped, allowlisted HTTPS provider links, screened by the same
Google gate without storing the URL in the safety log. We do not process money.
An ended news page redirects to a valid retained HTTP(S) destination after its
last local calendar day, without a second scan count. Without a retained URL
or a readable page, the hosted page remains available. Apply the migration on
staging before merging; rollback application code only, retaining the data.
