# C-37 · Knowing where visitors and buyers come from

Texts: `texts/analytics.json` (`consent.*` goes into `messages/consent`, `found.*` into the new namespace `found`). Nothing here touches scanned pages (`/qr/…`, ltqr.net): they stay free of measurement.

## What the founder wants to see
"Which of the things I do to spread the word works best?" So: visitors, sign-ups, purchases and euros **per place** where a link was put. Google Analytics shows the visitors who
agreed. `/admin/sources` shows our own orders. A question after the purchase fills in the people who did not agree.

## 1. Google Analytics
- Google tag (`gtag.js`) with the measurement ID in `NEXT_PUBLIC_GA_MEASUREMENT_ID` (`G-5QTELFDW1D`, set in Vercel for Production only). Empty or not `^G-[A-Z0-9]+$`: no analytics at all.
- **Not** the Tag Manager container `GTM-WVLRT6MR`, which Google offered during set-up. One tag is enough, two would count everything twice, and a container could load scripts nobody reviewed.
- Extend `app/_components/consent/measurement.ts`; do not write a second path. Today `measure()` needs advertising consent. New rule: an event goes to the `G-` ID with analytics
  consent, to the `AW-` ID with advertising consent, to both with both, always with an explicit `send_to`. The label conversions of Google Ads stay as they are.
- The script loads only after a "yes", when the page is idle (`requestIdleCallback`, fallback `setTimeout`). Before an answer or after "no": no request to Google, not even a cookieless one.
- Consent defaults stay `denied` for all four; update from the choice. Set `ads_data_redaction` to true. `allow_google_signals` and `allow_ad_personalization_signals` follow advertising consent.
- Config: `send_page_view: false`, `cookie_expires: 15552000` (180 days), `cookie_flags: "SameSite=Lax;Secure"`.
- **Page views** are sent by us, once per page, also on moves inside the site. Set `page_location`, `page_referrer` and `page_title` with `gtag("set", …)` first, so that events Google adds itself carry them too.
- **Clean addresses.** A pure function `measuredLocation(url)` with tests: keeps origin, path and only `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `gbraid`, `wbraid`. Everything else in the query goes
  (`session_id`, `code`, `next`, `email`…). On private paths (`/dashboard`, `/admin`, `/invite`, `/transfer`, `/login`, `/cancel`, `/digest`, `/booking`, `/form-privacy`; with or without a language in front) no event is sent, and the location is set to the plain site address so nothing private leaves with an automatic event. The referrer is cleaned the same way.
- **Events:** `page_view`; `sign_up` (exists); `file_download` with `kind` and `format` when a free code is downloaded; `begin_checkout` and `purchase` with `value`, `currency`, `transaction_id` and one item (`permanent_single`, `pack_10`, `pack_50`, `business_monthly`…).
  `begin_checkout` for plans on `/pricing` and `purchase` on `/pricing/done` do not exist yet: add them. The value of a plan is what was really paid for the first period, read on the server like the existing `conversionValue`; unknown means no event.
- Taking consent back: update consent, delete `_ga`, `_ga_*` and `ltqr_source`, reload, as the panel does for advertising now.

## 2. The choice panel
- The question changes, because its purpose does: `consent.description` from the texts. `descriptionSettings` must still occur in it word for word. Under "Analytics" in the settings: `analyticsDescription`.
- `CONSENT_MAX_AGE` becomes 180 days. The version in the cookie becomes 2; a version 1 answer counts as no answer, because nobody was asked about analytics then. Same buttons, equal weight, same place.

## 3. The source of a purchase
- Pure module `modules/marketing/domain/source.ts` with tests. `sourceFrom({ url, referrer })` returns `{ source, medium, campaign }`:
  1. `utm_*` from the address, lower case, trimmed, `[a-z0-9._-]` only, 60 characters each;
  2. `gclid`, `gbraid` or `wbraid`: `google / cpc`;
  3. a known referrer. Search (`organic`): google, bing, duckduckgo, yahoo, ecosia. AI (`ai`): chatgpt.com, chat.openai.com, claude.ai, perplexity.ai, gemini.google.com, copilot.microsoft.com. Social (`social`): facebook, instagram, tiktok, linkedin, youtube, x.com, t.co, reddit, pinterest;
  4. another site: its host name / `referral`. Our own hosts, `checkout.stripe.com` and the hosts of payment and sign-in: never a source;
  5. otherwise `direct / none`.
- The landing address and `document.referrer` are read **after** analytics consent. While the visitor has not answered, keep them only in a variable of the page: no cookie, no storage, nothing sent.
- After "yes": cookie `ltqr_source`, first party, `SameSite=Lax; Secure`, 90 days, JSON `{ v: 1, first: {…, at}, last: {…, at} }`. `first` never changes. `last` changes with a new visit from outside, but `direct` never replaces a real source.
- When a checkout starts (one code, pack, plan) the server reads the cookie **only if** the consent cookie says analytics, checks it with the same rules, and saves it as `source jsonb` on `orders` and `subscriptions` (new nullable columns, one migration). A bad cookie is ignored. **A purchase never fails or waits because of this.**
- Do not put it into Stripe metadata.

## 4. "How did you find us?"
- On `/create/done`, `/packs/done`, `/pricing/done`, under the existing content: a quiet question with seven buttons (`found.*`), one tap, saves, thanks. Never a popup, never before the payment, never twice for one order.
- Shown to everyone, with or without consent: the person tells us, nothing is read from the device. Saved as `found_by text` (checked list) on the order or subscription through a server action that accepts only a session ID it can match to a paid order. Not sent to Google.

## 5. `/admin/sources` (English only, like all admin)
- Look of the other admin pages; tab "Sources". Periods: 7, 30, 90 days, all.
- **Table 1, orders by source:** source, medium, campaign, orders, euros, average. Switch between first and last source. The line "Not known (no permission)" always stands there with its numbers, so nobody reads the table as the whole truth. Refunded and disputed purchases are left out of the euros and shown as a number. Test payments are labelled, as in Orders.
- **Table 2:** answers to "How did you find us?" with orders and euros.
- **Links to share.** Table `share_links`: `name` ("Flyer café Cobh"), `channel` (google_ads, chatgpt_ads, facebook, instagram, tiktok, linkedin, email, print, partner, other), `path` on our site, `campaign` (made from the name, unique), `created_at`, `archived_at`. The page builds
  `https://lifetimeqrcode.com<path>?utm_source=…&utm_medium=…&utm_campaign=…`, with Copy and, for print, a QR picture made by the existing renderer. Fixed channels, so "Facebook", "facebook" and "fb" never become three places.
- A short note on the page says where visitors are: Google Analytics, Reports, Acquisition, with a link.
- Numbers come from one SQL function per table, for the service role only, with tests for periods, refunds and unknown.

## 6. Privacy policy (`/privacy`, English)
Replace "We do not use any analytics cookies today…" by what is now true. List `_ga` and `_ga_5QTELFDW1D` (analytics, only with consent, set by Google, 180 days) and `ltqr_source` (analytics, only with consent, 90 days); `ltqr_consent` is now six months. Say what is measured, that the source is saved with
the order, that the answer to "How did you find us?" is voluntary, and add Google Ireland Limited to the recipients for analytics. Raise the date. Claude reads this text word by word.

## Files
May touch: `app/_components/consent/**`, `modules/consent`, `modules/marketing`, `modules/billing/server/{checkout,subscriptions,orders,admin}.ts` (saving and reading `source` and `found_by` only), the three done pages, `app/[lang]/{create,packs,pricing}/actions.ts` (passing the source on),
`app/_components/generator/download-bar.tsx` (the event), `app/[lang]/admin/sources/**`, `admin/_lib/nav.tsx`, `app/[lang]/privacy/page.tsx`, `messages/{consent,found,site}`, one migration, `.env.example`, e2e, ADR 0019.
Must not touch: `app/qr/**`, `workers/**`, prices, the amounts and steps of any checkout.

## Tests
- Unit: `sourceFrom` (every rule, bad input, 300-character values), `measuredLocation` (a `session_id` never survives), consent versions, first and last source.
- e2e with a fake Google host: before an answer, after "Reject all" and with a version 1 cookie there is **no** request to any Google host; analytics only: `G-` and never `AW-`; both; taking it back removes the cookies; three page moves give exactly three page views; nothing from `/dashboard`.
- e2e: arrive with `utm_*`, agree, buy: the order has the source; the same without agreeing: the order has none and the purchase works; with a broken cookie the purchase works; the answer on the done page is saved once; `/admin/sources` shows all of them; a customer gets 404 there like on other admin pages.
- Lighthouse mobile stays at 0.95 or higher; the compressed size of `/` grows by at most 2 KB.
