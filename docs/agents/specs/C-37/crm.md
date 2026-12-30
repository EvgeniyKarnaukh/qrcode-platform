# C-42 · Direct CRMs

Screens: `4-…`, phones 1 and 4. Mockup: `conn`, `zap`. Texts: `texts/crm.json` (`direct.*`, `reason.*`, `salesforce.*`, added to the namespace `connections`). Builds on the queue of C-41. Each service has its own switch: no keys in the environment, no row in the account. Order: HubSpot, Pipedrive, Zoho CRM, Salesforce. **Read the present documentation of each before writing it** and link the pages in the report;
if you cannot open them, build only what the notes below cover, and say so. Never guess an endpoint.

## Common
- OAuth 2 with authorization code. `/api/connections/<service>/start` and `/callback`. `state`: random, stored as a hash with user, account and service, one use, 10 minutes, also bound to a cookie. PKCE where offered. The return address is fixed, never from the request. After it: `/dashboard/connections` with success or a plain reason.
- Ask for the smallest rights. The screen before leaving (`ask` in the mockup) says in three lines what we will do.
- Refresh tokens are encrypted (C-41). Refresh under a lock per connection, because some services give a new refresh token each time and make the old one useless.
- **What we write:** one contact or lead per request, found by email first so nobody gets two, plus the message as a note, and the name of the page as source. Never overwrite a field that the owner has already filled in. Never delete.
- **Decisions of 30 Dec 2026 (Claude, after Codex's report in #149):**
  - *Emails in a service's URL.* README §4 rule 6 is about addresses we make, show, log or store. A search the service only offers as a GET (Pipedrive `GET /api/v2/persons/search?term=…&fields=email&exact_match=true`) may carry the visitor's email in its query, because the same email goes to the same service in the body anyway. Only server to server, HTTPS, no redirects followed, and the URL is never logged, traced, stored or put in an error text (store our own reason code instead). Where a body-based way exists, use it (Zoho: COQL `POST`; revoking: the documented POST with form data). Tokens never go in a URL.
  - *A request with a phone number and no email:* create a new contact or lead without the email search. No phone search.
  - *Salesforce* is different from the three others: Web-to-Lead creates a new lead each time and confirms nothing. So the test "same email twice gives one contact and two notes" applies to HubSpot, Pipedrive and Zoho only. Salesforce shows `salesforce.repeats` under its steps instead of `direct.ask2Hint`; its test button sends a lead and shows `salesforce.testSent` (not `direct.testMade`); state "Handed over" for both.
- After connecting: the page of the service as in the mockup: Connected, the four lines "Name > Contact name", the last request, "Send a test request" (makes a contact "Test from Lifetime QR Code" and says so), "Disconnect". Disconnecting asks first, revokes the token at the service, deletes ours. Contacts already made stay.
- In the request (C-40): name of the service and Sent, Waiting or Not sent with a reason in our words.

## Per service
| Service | Notes from 28 Dec 2026 |
| --- | --- |
| HubSpot | App for the marketplace; up to 25 installs before it is approved there. Contacts read and write, notes. Env `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET` |
| Pipedrive | A "private app" set to live: any company can install it by link, no review ([docs](https://pipedrive.readme.io/docs/marketplace-registering-a-private-app)). Public or private cannot be changed later. Person, note, lead. Env `PIPEDRIVE_…` |
| Zoho CRM | Server-based client with Multi-DC switched on. The return carries `location` and `accounts-server`: check `accounts-server` against the fixed list of Zoho's domains, keep it with the connection, and use the API address of that region ([docs](https://www.zoho.com/crm/developer/docs/api/v8/multi-dc.html)). Leads with upsert by email. Env `ZOHO_…` |
| Salesforce | No OAuth: since September 2025 Salesforce lets ordinary users connect only apps their administrator has installed. Use its own Web-to-Lead: the owner pastes the organisation ID, we send the form that Salesforce documents. It takes 500 leads a day and gives no real answer, so the state is "Handed over", never "Received by Salesforce". reCAPTCHA must be off there; say so in the steps |

## Files
`modules/connections/**`, `app/api/connections/**`, `app/[lang]/dashboard/{connections,requests}/**`, `messages/connections/**`, `.env.example`, e2e. No new migration should be needed beyond the table for `state`.

## Tests
Fakes for all four. `state` missing, used twice, too old, from another user or account: refused. A refused permission leads back with a reason. An expired token is refreshed once by two parallel sends. `invalid_grant` makes `broken` and one email. The same email twice gives one contact and two notes (HubSpot, Pipedrive, Zoho). Salesforce: one Web-to-Lead form per request, test shows `salesforce.testSent`. No fake ever sees a token in a URL; for Pipedrive, a test proves that the search URL appears in no log line and no stored error. An `accounts-server` that is not Zoho's is refused. Disconnecting removes the secret from the database.
