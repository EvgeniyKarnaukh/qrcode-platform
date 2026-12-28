# C-40 · Contact form and Requests

Screens: `1-after-scan.png` (phones 2 and 3), `2-…` (phone 3), `3-requests.png`. Mockup: `garden`, `gardenOk`, `formSet`, `list`, `one`, `mail`, `pc2`. Texts: `texts/page.json` (visitor), `texts/requests.json` (namespace `requests`: account and email).

## 1. The form on the page
- Shown when: the switch is on, `page_settings` belongs to the present owner, and the plan includes `page_form`. Fields: name and "Phone or email" always; message and preferred date as the owner chose. Labels are ours and cannot be changed by the owner. That is on purpose: nobody can build a form that asks for a password or a card number.
- Under the button: `form.detailsGoTo` with the page's name, `form.privacy` (link to a small page about this form, section 5) and `form.neverSend`.
- **Sending.** `POST https://<our site>/api/pages/<slug>/requests`. The page is on ltqr.net or the customer's domain, and the Worker does not pass on `POST` there, so the address is always our site. With script: `fetch`, the address bar stays, the answer replaces the content by the "Request sent" screen, focus on its h1.
  Without script: a normal form post; the answer is that screen as a page. No Worker change is needed.
- CORS for this address only: `Access-Control-Allow-Origin: *`, no credentials. An `Origin` header may be missing or `null` (the page has `no-referrer`), so it is no proof of anything.
- "Request sent" says **who** answers and to which address, and shows the message. What was typed is lost only after success; on an error everything stays and the reason stands above the button (`form.failed`, `form.tooMany`, `form.nameMissing`).
- "Phone or email": accept a valid email or 5 to 20 digits with the usual signs. Otherwise `form.contactInvalid`.

## 2. Against spam, without a puzzle
- A hidden field that people never see; filled in: answer as if all went well, save nothing.
- A signed stamp in the form (HMAC over slug, time and random value; key derived like the one of the digest links): younger than 2 seconds or older than 24 hours is refused with `form.tryAgain` and a new stamp, so one more tap works. The same stamp saves one request only: a double tap or a retry never makes two.
- Limits, counted in the database in one statement: 5 per 10 minutes for one sender and page, 200 a day per page, 1,000 a day per account. The sender is a daily salted hash of the IP (as in `modules/safety`), deleted after 24 hours.
- Limits on length: name 100, contact 254, message 2,000. More than two links in a message: saved, but marked `maybeSpam` and sent in no email.
- No Turnstile or reCAPTCHA now; it would load a third party on the customer's page.

## 3. Requests
Migration: `page_requests` (`id`, `account_id` on delete cascade, `code_id` on delete set null, `page_name` and `code_name` as they were, `name`, `contact`, `contact_kind`, `message`, `preferred_date`, `lang`, `status` `new|open|done`, `maybe_spam`, `stamp` unique, `created_at`, `expires_at`).
- `/dashboard/requests`, tab and menu row after "My codes", shown when the account has the feature **or** has requests. Needs `requests.manage`.
- List as in the mockup: `newCount`, chips All, New, Done, rows with first letter, name, first line, coral dot (and the word "New" for screen readers), time ("10:42", "Yesterday", "26 Dec") in the owner's time zone. 50 per page. Empty: one sentence and a button to the page editor.
- Open: `/dashboard/requests/[id]`; on a computer both side by side. Opening makes `new` to `open`. Reply by email (`mailto:` with subject) or Call, Mark as done and back, Delete (asks first, really deletes).
- "Download as a table": CSV of the shown filter. Cells that begin with `=`, `+`, `-`, `@` are made harmless for spreadsheets (reuse the existing CSV helper if it does this; if not, add it there).
- The number of new requests stands next to the tab and the menu row.
- **After the plan ends** everything here can still be read, downloaded and deleted. New ones do not arrive, because the form is gone.
- Kept for 24 months, then deleted by a nightly job (`/api/cron/pages`, new in `vercel.json`). Requests are in the account's full export and are deleted with the account.

## 4. The email
- To the address in the form's settings; `Reply-To` is the visitor's email if there is one, and then the last line `email.replyHint` stands there. Look as in the mockup with the existing email blocks. In the language of the owner's account.
- Subject `email.subject` with the name: strip line breaks, 60 characters.
- **An address must be confirmed before we write to it.** The owner's own and team members' addresses count as confirmed. Any other gets one email with a link (one time, 7 days); until then requests go to the owner. Otherwise strangers could use us to fill somebody's mailbox.
- Sent in `after()`. If it fails, the request is still saved; try again with the ten-minute job (section 1 of `connections.md` describes the queue; build it here if that is simpler: table `page_deliveries`).
- At most 50 emails per account and hour; beyond that one email says how many more are waiting.

## 5. Privacy
- The owner is the controller, we are the processor. `/form-privacy/<slug>` (English and the visitor's language, `noindex`; texts `formPrivacy.*`): who receives the data (page name, contact details from the page), what for, how long (up to 24 months), how to ask for deletion (from the owner; if they do not answer, our support), and a link to our privacy policy.
- The words of `/privacy`, `/dpa` and `/terms` change in C-44. **Until C-44 is merged the form stays behind `PAGE_FORMS=on`**, set only for previews and tests.

## Files
May touch: `modules/pages/**`, `app/api/pages/**`, `app/api/cron/pages/**`, `app/api/cron/edge-sync/route.ts` (one guarded call, as for domains), `app/[lang]/dashboard/requests/**`, `app/[lang]/form-privacy/**`, the editor from C-39, `account-header.tsx`, `account-menu*.tsx`, `modules/portability`, `modules/notifications`, `vercel.json`, `messages/{page,requests,page-editor}/**`, one migration, e2e.

## Tests
- Unit: the stamp (too young, too old, changed, for another slug), limits, contact, subject, CSV cells.
- e2e: send with and without script; double tap gives one request; hidden field; sixth request; plan ended; code transferred: the old owner keeps old requests, the page shows no form; the switch off; an unconfirmed address gets nothing but the confirmation; a viewer gets 404; account A never sees requests of account B, also not by ID; the page on a customer's own domain can send.
- The visitor's name `<img src=x onerror=…>` is plain text in the list, the email, the CSV and the page.
