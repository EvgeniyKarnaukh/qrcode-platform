# C-37 to C-44: a page behind the code, requests, booking, and knowing where buyers come from

Asked for and approved by the founder on 28 December 2026. He wants it built as fast as good work allows; payments stay in
test mode until he says otherwise. Read this file before any card, then the file of your card.

| Card | File | Result |
| --- | --- | --- |
| C-37 | `analytics.md` | Google Analytics after consent, the source of each purchase, `/admin/sources` |
| C-38 | `page.md` | The data of a page and the public page a scan opens |
| C-39 | `editor.md` | Making and editing a page, own photo and logo |
| C-40 | `form.md` | Contact form, email to the owner, Requests in the account |
| C-41 | `connections.md` | Connections: booking link, Zapier, Make |
| C-42 | `crm.md` | Direct HubSpot, Pipedrive, Zoho CRM, Salesforce |
| C-43 | `booking.md` | Booking in the owner's Google or Outlook calendar |
| C-44 | `launch-texts.md` | Prices, help, legal texts, three pages for search engines |

C-37 stands alone. The others build on each other in this order, except that C-42 and C-43 both need only C-41.

Pictures: `screens/1…4` are the approved screens, `screens/5-drawings.png` the drawings. `mockup.html` is the clickable mockup: open it
in a browser, or read it as text (one `SC` entry per screen). Its Russian captions explain the screens to the founder; the screens
themselves are in English. Names and people in it are invented. Do not copy its markup or script.

**What wins:** look, sizes, order: the mockup. Behaviour, states, rules: the file of the card, then this file. Words: the
`texts/*.json` files. `AGENTS.md` wins over everything here.

## 1. The idea

Many small businesses have no website, or their website does not answer the one question a person with a phone has. A scan of our code
can open one calm page: who this is, one main button, call, map, opening hours. With a plan the page also takes requests or bookings,
and they arrive where the owner already works: email, calendar, CRM.

- **For the person who scans:** one screen, no cookies, no account, nothing to install. They see at once whether the shop is open.
- **For the owner:** no design work. Every part of the page is one row; what is not needed is switched off. It looks good
  before they change anything, because there is a ready drawing and a colour.
- **For us:** a reason to buy the €29 code without a website, and a reason to take a plan.

If a detail is not described, choose what serves the person with the phone in the street: fast, obvious, big enough to tap.

## 2. Decisions by the founder, not open for change

1. The **page itself comes with every permanent code**, at no extra cost. The **contact form, booking and CRM** are in Business and Agency.
2. **When a plan ends the page stays.** Only the form and booking disappear from it. That is ADR 0003 for pages.
3. The owner picks **one of the ready drawings or uploads a photo**.
4. The parts of the page are rows with switches, as in the mockup.
5. Requests go to the owner's email **and** to a "Requests" list in the account.
6. Visitors' data on these pages belongs to the owner. No advertising, no analytics scripts and no cookies on a scanned page, ever.
7. Google Analytics is wanted for our own site, to judge which promotion works.

## 3. How it fits the code we have

- Scanning works as today: Worker, then KV, then `resolveRedirect`. **`resolve.ts` does not change.** A page is a new content type `page` in
  `modules/redirect/domain/record.ts`, so it already resolves to `content`, and the Worker passes it to `/qr/<slug>` (ADR 0012).
  A Worker that does not know the type yet hands the scan to the app, so the code opens either way, only the scan is not counted. That is why the
  production Worker is deployed after C-38 and before C-39 is merged.
- New module `modules/pages`: page content, private settings, photos' use, requests. New module `modules/connections` (C-41): outside services.
  Boundaries as in `modules/README.md`; add both to its table.
- One **pure** renderer in `modules/pages/domain/render.ts` makes the HTML of the page. The public route and the owner's preview both call it, so the
  preview is the page and never a copy of it.
- What a plan includes is asked of `modules/entitlements`, never of a plan name. New features: `page_form`, `page_booking`, `connections`, in Business and Agency.
- Who may do what is asked of `hasPermission`. New permissions: `requests.manage` (owner, admin, editor) and `connections.manage` (owner, admin). A
  viewer sees no requests: they are other people's personal data.
- Every link the owner sets goes through `getDestinationIssue` and `screenDestination`. HTTPS only.
- Every change of a code (its type, its name) goes through `modules/codes`, so `syncEdge` runs.

### Private settings and a code that changes hands
Public content and private settings live apart. `code_pages` holds what the visitor sees. `page_settings` holds the rest (where requests go, form fields,
booking) **with the `account_id` it was made in**, and counts only while that equals the code's present owner. So a transferred code keeps its page, but its form and booking
are off until the new owner sets them up, and nobody has to remember to clear anything. Requests stay with the account that received them.

## 4. Rules for every card

1. **A page never answers 410, 404 or an empty screen because of us.** No content row: show the code's name on the drawing `plain`. Unknown drawing, colour or field: the default.
   Plan could not be read within 1.5 s: show the form anyway and check again when it is sent. Database down: 503 with "try again", as `/qr/[slug]` does today.
2. Owner's text is untrusted. It is escaped in one place in the renderer; no HTML, no Markdown. Lines break where the owner broke them.
3. Look of the signed-in pages: `docs/agents/specs/C-23/README.md`, sections 1 to 4. Use its parts: `AccountHeader`, `Sheet`, `RowMenu`, `Icon`, `accountPrimary`, `accountQuiet`, `accountDanger`, `accountField`. The switch
   from the mockup is a new shared part (`role="switch"`, 52 × 30 px, tap area 44 px).
4. Texts: `texts/<name>.json` (there for C-37 to C-41; Claude adds the others before their card is `ready`) holds all ten languages. Copy the strings exactly into `messages/<namespace>/`. A word that is missing there: use an existing catalog key if one fits; otherwise add it in all
   ten languages by `docs/i18n/glossary.md` and list it in the report.
5. Every new table: RLS on, no policy for `anon` or `authenticated` unless the card names one, `revoke all` from both, only the server (service role) reads and writes, account checked in the
   server function. Every migration is a new file with a unique version and a rollback note. **Claude applies it to staging before the merge.**
6. Keys, tokens and visitors' data never appear in logs, URLs, error texts, Google Analytics or the repository, which is public.
7. A feature whose key or account is missing is **not shown**. No greyed-out button, no "coming soon" in the account.
8. No new paid service. No new runtime dependency: OAuth and the APIs are a few `fetch` calls.
9. Each card adds or updates an ADR for what it decides (next free numbers: 0018 pages, 0019 site measurement, 0020 connections) in the style of the existing ones, and its own rows in `scripts/e2e-scope.mjs` where needed.
10. Each card has an e2e spec with pictures of every state at 360 and 1280 px (`info.attach`), axe with every sheet open, no sideways scroll at 320 px in en, de, uk. Every old check stays.
11. Tests use local fakes next to `e2e/fake-resend.mjs`; no test calls a real outside service. The address of each service is overridable by an env var that is ignored in production.

## 5. When it is finished

Done means, for the whole order:
- An owner with only a €29 code makes a page on a phone in under two minutes, prints the code and later changes the page.
- A visitor sends a request; it is in the owner's email and in Requests within a minute, and in the chosen CRM or Zapier.
- A visitor books a free time; it is in the owner's calendar; the same time cannot be booked twice.
- The plan ends: the page still opens, form and booking are gone, old requests can still be read and downloaded.
- The founder opens `/admin/sources` and sees which place brought how many orders and how much money.
- Full e2e and Lighthouse are green, Claude has checked every screen against the mockup and tried the whole way on the live site.

Switching on live payments is not part of this. That is L-12 and needs the founder's own word.

## 6. Found while writing this plan

- **Direct calendars wait for others.** Google checks apps that use calendar data; its page says up to 10 days, and before that at most 100 people may connect and they see a warning
  ([sensitive scopes](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification), [audience](https://support.google.com/cloud/answer/15549945)). Microsoft blocks many work accounts until the publisher is verified
  ([publisher verification](https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview)). So C-43 is built behind switches and does not hold up the rest.
- **HubSpot** allows 25 installs before the app is approved for its marketplace ([changelog](https://developers.hubspot.com/changelog/new-marketplace-distribution-app-install-limits)).
- **Zapier's** "Webhooks" is only in its paid plans ([help](https://help.zapier.com/hc/en-us/articles/8496288690317)). Say so where the owner chooses it.
- **Cookie law.** The European Data Protection Board counts links with a source label as "gaining access" to the visitor's device, the same rule as cookies
  ([Guidelines 2/2023, paragraphs 47 to 51](https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)). The Irish regulator asks for consent for analytics cookies and says a saved choice should last six months at most
  ([guidance note](https://www.dataprotection.ie/sites/default/files/uploads/2020-04/Guidance%20note%20on%20cookies%20and%20other%20tracking%20technologies.pdf)). So the source is read only after "yes" to analytics, and our 12-month choice becomes six months.
