# C-41 · Connections: booking link, Zapier and Make

Screens: `4-calendar-and-crm.png`, phone 1; `3-…`, line "HubSpot, Sent". Mockup: `conn`, `one`. Texts: `texts/connections.json`, namespace `connections`.

## 1. Data and queue
- `connections`: `id`, `account_id` on delete cascade, `service` (`webhook`, later `hubspot`…), `name`, `status` (`on`, `paused`, `broken`), `config jsonb` (nothing secret), `secret text` (encrypted), `last_ok_at`, `last_error` (a code, no text of the other side), `created_by`, `created_at`. One per service, up to three webhooks per account.
- `page_deliveries`: `request_id` on delete cascade, `connection_id` on delete cascade, `status` (`waiting`, `sent`, `failed`), `attempts`, `next_at`, `error`, unique (`request_id`, `connection_id`).
- **Encryption:** AES-256-GCM, key from `CONNECTIONS_KEY` (32 bytes, base64), random IV, `connection.id` as additional data, a version in front so the key can be changed. Without the key: no Connections in the account.
- **Delivery:** at once in `after()`, then after 10 minutes, 1, 6 and 24 hours by the ten-minute job. Claim a row in the database before sending, so that two runs never send it twice. After the last try: `failed`, seen in the request with a button "Send again", and one email a day at most per connection. `401` or `invalid_grant`: `broken`, one email, no more tries until it is connected again.
- Requests marked `maybe_spam` go nowhere by themselves; "Send again" sends them.
- Every service is one file with the same shape: `send(request, connection)` returns `sent`, `retry` or `broken`. The page, the queue and the account do not know services.
- The plan ends: `paused`, nothing is lost; the plan is back: works again.

## 2. `/dashboard/connections`
- Tab and menu row "Connections" (`connections.manage`, plan with `connections`; otherwise the row leads to a page with one sentence and the button to the prices). Two groups, Calendar and CRM, rows as in the mockup: square of 42 px with the first letter in the colour from the mockup, name, second line, "On" with the check icon, chevron. **No logos of other companies.**
- Rows appear only for what works: in this card "Another booking page" and "Any other CRM".

## 3. Booking by link
- The row "Book button" in the page editor (C-39) now has a switch and a sheet: label (default `book.label`, 30 characters) and the link. HTTPS, `getDestinationIssue`, `screenDestination`, and the daily recheck. Hint: Calendly, Booksy, Fresha, a Google booking page or any other link.
- On the page: a big button with the calendar icon under the text. When there is a main button too, booking comes first and the other becomes quiet. It opens the link; nothing of the other site is embedded, so no foreign cookies on our page.
- Shown only with `page_booking` in the plan.

## 4. Any other CRM: webhook
- Reuse what `modules/api` has: `webhookUrlIssue`, signature, `deliver` (no redirects, 10 s). Move it to a shared place if a module boundary is in the way; the API's behaviour does not change.
- Sheet: address, button "Send a test request", short steps for Zapier and Make (`hook.make1` or `hook.zapier1`, then `hook.step2` and `hook.step3`). Say that Zapier asks for a paid plan for this and Make has a free one (check both pages again while building, and cite them in the report).
- Body: `{ id, object: "event", type: "request.created", created, data: { request_id, page, code: { slug, name }, name, contact, contact_kind, email, phone, message, preferred_date } }`. Header `Idempotency-Key` = request ID. The signing secret can be shown again on demand to `connections.manage`.
- Describe the event on `/developers`.

## Files
May touch: `modules/connections/**` (new), `modules/pages`, `modules/api` (moving only), `app/[lang]/dashboard/connections/**`, `dashboard/requests/**`, the page editor, header and menu, `app/api/cron/edge-sync/route.ts` (one guarded call), `messages/**`, `.env.example`, one migration, e2e, ADR 0020.

## Tests
- Unit: encryption (wrong key, changed text, wrong connection), the times of the tries, two runs at once.
- e2e with a fake receiver: a request arrives signed; 500 then 200: sent once, `sent`; 410 five times: `failed` and one email; a private address is refused; the plan ends and comes back; account B cannot see, test or remove A's connection; the secret is in no HTML except after "Show".
- A slow receiver (9 s) does not delay the visitor's "Request sent".
