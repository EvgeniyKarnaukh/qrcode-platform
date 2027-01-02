# Backlog

Written by **Claude** (management). **Codex reads it and never edits it.** Rules: `AGENTS.md`
section 3. Last updated: 2027-01-01.

How to read it:
- Owner `codex` = Codex does it; owner `claude` = Claude does it (payments, database security,
  redirects, production). Codex never touches files listed under a Claude task in progress.
- Status: `ready` (take it) · `queued` (not yet, waits for something) · `in-progress` · `in-review`
  (PR open) · `changes-requested` (fix it first) · `blocked` · `done`.
- At most **2** Codex tasks are `ready`/`in-progress`/`in-review`/`changes-requested` at a time.
  Claude moves the next task to `ready` when one is merged.
- Take the **first** `ready` task with owner `codex`, from the top.
- Plan references (Т05 etc.) point to the launch plan: https://claude.ai/artifact/W6ByXwahhnXCEpdqM9iec3

## Queue overview

| ID | Title | Owner | Status | Depends on | Due | PR |
| --- | --- | --- | --- | --- | --- | --- |
| C-01 | Cookie consent and ad conversion events | codex | done | — | 22 Dec | #24 |
| C-02 | Languages, part 1: German, French, Spanish + language switcher | codex | done | — | 23 Dec | #25 |
| C-03 | Dashboard search, folders and tags | codex | done | — | 23 Dec | #39 |
| C-04 | Structured data and technical SEO | codex | done | — | 24 Dec | #41 |
| C-05 | Languages, part 2: Italian, Portuguese, Dutch, Polish, Ukrainian, Turkish | claude | done | C-02 | 27 Dec | #46 it, #48 pt, #50 nl, #52 pl, #58 uk, #60 tr |
| C-06 | FAQ page and help center (20 articles) | codex | done | — | 25 Dec | #42 |
| C-07 | Small fixes: branded digest email, framed codes on print sheet | codex | done | — | 25 Dec | #45 |
| C-08 | /pricing: live subscription checkout | codex | done | L-02 (done) | 26 Dec | #36 |
| C-09 | Business features UI (Brand Kit, advanced stats, full export) | codex | done | L-01, L-02 | 27 Dec | #49 |
| C-10 | Agency UI: team, invites, clients, client reports | codex | done | L-03 | 27 Dec | #54 |
| C-11 | Tender batch: 1,000 codes in one file + customer report | claude | done | — | 27 Dec | #61 |
| C-12 | GS1 Digital Link generator (stretch) | claude | done | — | 28 Dec | #59 |
| C-13 | Rewrite de, fr, es catalogs to native quality | claude | done | C-05 | 29 Dec | #55 de, #56 fr, #57 es + honest pricing line in #60 |
| C-14 | Credits paid by bank transfer (tender customers) | claude | done | C-11 | 30 Dec | #62 |
| C-15 | Whole-site check as a buyer (phones, tablets, desktops) and fix every bug found | claude | done | — | 25 Dec | #64, #67, #71–#75, #77 |
| C-16 | Independent review of money, redirects and access rights (findings + failing tests) | codex | done (10 findings, fixes in L-17) | — | 27 Dec | #78 |
| C-17 | Second reading of German and Spanish texts for meaning errors | codex | done (61 fixes; open questions for a native speaker in report) | — | 27 Dec | #84 |
| C-18 | Accessibility check (WCAG 2.2 AA) of every page with axe in e2e | codex | done (axe spec in CI, 4 fixes) | — | 28 Dec | #85 |
| C-19 | Honest-claims and broken-link check of every public page in 10 languages | codex | done (link spec in CI, claims fixed in 10 languages) | — | 28 Dec | #86 |
| C-21 | Admin tables on phones: emails and links on one line; drop the cancel note in the dashboard subscription block; rename "Manage or cancel" (founder's requests 24 Dec) | codex | done (note also removed from /pricing/done by Claude) | — | 26 Dec | #88 |
| C-20 | Second reading of fr, it, pt, nl, pl, tr texts for meaning errors | codex | done (112 fixes) | — | 29 Dec | #87 |
| C-22 | Compact "My codes" on phones, exactly as the approved mockup, plus the shared icons and quiet links (founder's request 24 Dec) | codex | done (round 2 by Claude) | — | 27 Dec | #89 |
| C-23 | New look of the account, part 1: shared header, sheet, menu and the Team page | codex | done (look fixes by Claude) | — | 27 Dec | #95 |
| C-31 | New look: the account menu (mockup approved by the founder 27 Dec) | codex | done | C-30 | 28 Dec | #111 |
| C-24 | New look of the public pages: header, menu, footer, cookies, generator, home (approved 27 Dec) | codex | done | C-31 | 29 Dec | #114 |
| C-32 | New look: Prices (approved 27 Dec) | codex | done | C-24 | 30 Dec | #115 |
| C-33 | New look: Help (approved 27 Dec) | codex | done | C-32 | 31 Dec | #116 |
| C-34 | New look: sign in, create a code, packs (approved 27 Dec) | codex | done | C-33 | after C-33 | #118 |
| C-35 | New look: the 17 pages for search engines (approved 27 Dec) | codex | done | C-34 | after C-34 | #119 |
| C-36 | New look: support, report, questions, 10 rules, API, legal pages, not found (approved 27 Dec) | codex | done | C-35 | after C-35 | #120 |
| C-37 | Knowing where visitors and buyers come from: Google Analytics after consent, source of each purchase, `/admin/sources` (founder's order 28 Dec) | codex | done | — | 29 Dec | #140 |
| C-38 | A page behind the code, part 1: its data and the page a scan opens (mockups approved 28 Dec) | codex | done | — | 29 Dec | #139 |
| C-39 | A page behind the code, part 2: making and editing it, own photo and logo | codex | done | C-38, then the production Worker deploy | after C-38 | #141 |
| C-40 | Contact form, email to the owner, Requests | codex | done | C-39 | after C-39 | #144 |
| C-41 | Connections: booking link, Zapier, Make | codex | done | C-40 | after C-40 | #145 |
| C-44 | Prices, help, legal texts and three search pages for all this | codex | done | C-41 (founder approved `legal.md` 29 Dec) | after C-41 | #147 |
| C-42 | Direct HubSpot, Pipedrive, Zoho CRM, Salesforce | codex | done | C-41, developer accounts | after C-41 | #149 |
| C-45 | Choice "My link" or "Landing page" directly on the code's page | codex | done | C-39 | 2 Jan | #152 |
| C-43 | Booking in the owner's Google or Outlook calendar | codex | done | C-41, Google and Microsoft apps | after C-41 | #153 |
| C-46 | One choice of five: data, scanned page, payment links, end date | codex | done | C-45 | 4 Jan | #158 |
| C-47 | One choice of five: tiles on the code's page and short settings | codex | in-review | C-46 | after C-46 | #160 |
| C-48 | One choice of five: help, prices, search pages | codex | queued | C-47 (texts ready: `specs/C-46/texts/words.json`) | after C-47 | |
| C-25 | New look: Clients and Own domain | codex | done | C-23 | 27 Dec | #97 |
| C-26 | New look: Brand kits and API | codex | done | C-25 | 28 Dec | #98 |
| C-30 | New look: My codes, the page of one code and the account menu (mockup approved by the founder 26 Dec) | codex | done | C-26 | 28 Dec | #100 |
| C-27 | New look: Many codes, Scans and Receipts | codex | done | C-30 | 29 Dec | #102 |
| C-28 | New look: after purchase, invitation and transfer pages | codex | done | C-27 | 29 Dec | #106 |
| C-29 | New look: Admin | codex | done | C-28 | 29 Dec | #108 |
| L-01 | `entitlements` module and plan table | claude | done | founder: plan limits | 22 Dec | |
| L-02 | Stripe subscriptions Business/Agency, portal, webhooks, multi-currency | claude | done | L-01 | 23 Dec | |
| L-03 | Workspaces (agencies): teams, roles, clients, code transfer | claude | done | L-01 | 25 Dec | #27 |
| L-04 | Public API v1: keys, limits, docs, scan webhooks | claude | done | L-01, L-03 | 26 Dec | #28 |
| L-05 | Paid dynamic codes of every type (vCard, text, etc. via hosted page) | claude | done | — | 24 Dec | #29 |
| L-06 | Language prefix in Stripe return URLs and dashboard links | claude | done | C-02 | 23 Dec | #35 |
| L-07 | Logos and print files in Cloudflare R2 | claude | done (live on staging bucket; production bucket lifetimeqr-files (EU) created by founder 23 Dec; switch is in L-12) | C-15 | 29 Dec | #68 |
| L-08 | Monitoring, alerts, incident runbook | claude | done | — | 24 Dec | #30 |
| L-09 | Codex rules: honest statuses, analytics switch, ltqr.net handover plan | claude | done | — | 26 Dec | #32 |
| L-10 | Legal texts for subscriptions, cookies, DPA; one support promise | claude | done | founder: wording | 26 Dec | #31 |
| L-11 | Security review and load test on staging | claude | done | L-04 | 27 Dec | #33 |
| L-12 | Production: Supabase Pro, live Stripe, regression, go/no-go | claude | on hold (founder's command 23 Dec: no paid services or live payments until he says go) | founder: go + spend | — | |
| L-13 | Custom domain for customers | claude | done (live: founder setup done, real domain tested on production 23 Dec; codex rule 5 live) | L-03, C-15 | 29 Dec | #69, #76 |
| L-14 | HIGH: Date.now() during prerender of signed-in pages (Supabase session) | claude | done | — | 20 Dec | #23, #26 |
| L-15 | Tortoise brand character: logo, icons, palette, home and thank-you motion | claude | done | founder: sketch chosen 22 Dec | 24 Dec | #63, #65 |
| L-17 | Fix the C-16 findings: P0 F01 F02 F08 F09 F10, then P1 F03–F07, P2 limit race | claude | done (all 10 + limit race, regression tests committed) | C-16 | 27 Dec | #80, #81, #82, #83 |
| L-16 | Card payments through Stripe Managed Payments (switch STRIPE_MANAGED_PAYMENTS off by default; live mode needs founder's yes) | claude | done (test-mode purchases verified 23 Dec; live mode is L-12, founder's yes) | founder: separate live Stripe account | 30 Dec | #66, #74 |
| L-19 | Receipts also list every payment for a plan: first, renewal, change of plan (founder's request 27 Dec) | claude | done | — | 27 Dec | #113 |
| L-18 | Online "cancel contract" function (Irish Consumer Rights Act 2022, s. 115A) for every right to cancel; condition of L-12 | claude | done | — | before live payments | |
| L-19 | Review invitations through Trustpilot, once per customer, a week after a live card purchase (ADR 0017, #129) | claude | done | — | — | |

---

## Codex tasks

### C-01 · Cookie consent and ad conversion events
- **Owner:** codex · **Status:** done (PR #24) · **Plan:** Т08 · **Due:** 22 Dec
- **Goal:** Ads start on 1 January. We must measure conversions in Google Ads, but under EU law no
  advertising cookie or tag may load before the visitor agrees.
- **May touch:** new `modules/consent/` (domain + ui), new `app/_components/consent/`,
  `app/[lang]/layout.tsx` (mount only), new `messages/consent/`, `app/[lang]/privacy/page.tsx` (cookie section only), `app/[lang]/create/done/page.tsx` and
  `app/[lang]/packs/done/` (fire the purchase event only), `modules/README.md` (one row), e2e test.
- **Must not touch:** `modules/billing`, `modules/redirect`, `workers/`, Stripe checkout code.
- **Acceptance criteria:**
  1. Banner on first visit with equal-weight "Accept all" and "Reject all" buttons and
     "Settings" (necessary always on; analytics; advertising). Choice stored for 12 months in a
     first-party cookie; "Cookie settings" link in the footer reopens it.
  2. Google Consent Mode v2: defaults `denied` for `ad_storage`, `ad_user_data`,
     `ad_personalization`, `analytics_storage` before any tag; updated only after consent.
  3. The Google tag loads only if `NEXT_PUBLIC_GOOGLE_ADS_ID` is set **and** advertising consent is
     given. With no ID set, nothing loads (so preview and CI stay clean).
  4. Events: `begin_checkout` (code and packs), `purchase` with value and currency `EUR` on the
     done pages (once per Stripe session id, no duplicates on reload), `sign_up` after first login.
  5. No layout shift from the banner (CLS stays < 0.1); Lighthouse mobile stays ≥ 0.95 on all 5
     CI pages; banner is keyboard and screen-reader usable.
  6. Unit tests for the consent state logic; one e2e test: reject all → no request to
     googletagmanager.com.
- **Needs from Yevhen (list in report):** Google Ads conversion ID and labels as env vars.

### C-02 · Languages, part 1: German, French, Spanish + language switcher
- **Owner:** codex · **Status:** done (PR #25) · **Plan:** Т21 · **Due:** 23 Dec
- **Goal:** The approved plan has 10 site languages by 31 Dec (EN, DE, FR, ES, IT, PT, NL, PL, UK,
  TR). This task proves the pipeline on 3 languages; C-05 adds the other 6.
- **May touch:** `modules/i18n/domain/locales.ts`, `modules/i18n/` tests, `messages/*/de.ts`,
  `messages/*/fr.ts`, `messages/*/es.ts`, `messages/*/index.ts` (register loaders only),
  `app/_components/site-chrome.tsx` (language switcher + translatable footer),
  `app/[lang]/layout.tsx` (`lang` attribute, hreflang), `app/sitemap.ts`, e2e test.
- **Must not touch:** legal page texts (stay English per ADR 0005, add a note "English text is
  binding" in the target language), `modules/billing`, `workers/`.
- **Acceptance criteria:**
  1. `LOCALES` = en, de, fr, es. `/de`, `/fr`, `/es` versions of every page under `app/[lang]`
     render translated text; English unchanged with no prefix.
  2. Every namespace has de/fr/es files with **all** keys (write a unit test that fails if a key is
     missing in a registered language). Natural, native-quality copy; keep brand terms (Lifetime QR
     Code, ltqr.net) and prices exact. Never translate "€29" into other currencies.
  3. Footer is translated (today it is English-only because client components share it: pass the
     text from the server layout).
  4. Language switcher in the header/footer keeps the current page; no automatic redirect by
     browser language (ADR 0005).
  5. `hreflang` alternates + `x-default` on every page and in the sitemap; canonical per language.
  6. Lighthouse mobile ≥ 0.95 still passes; no page grows its JS bundle by loading all languages.
- **Notes:** if a sentence cannot be translated without gluing pieces, change the English
  catalog to use `format()` placeholders first.
- **Review (round 1, PR #25), fix on branch `codex/C-02-...` and push:**
  1. e2e fails: `/create` renders two forms (Suspense fallback `CreateForm` stays next to the real
     one; two `#destination` inputs) → `e2e/permanent-code.spec.ts:86` strict mode violation. Passes
     on `main`. Fix the cause (likely the async `SiteHeader` + its `Suspense`, or the extra
     `getLocale()` await in `CreatePage`); do not change the test.
  2. Lighthouse: `/login` LCP 2911 ms > 2500. Passes on `main`. Remove what this PR adds to the
     critical path there. Keep thresholds.
  3. Translations to native quality: e.g. de "Kostenloser QR-Code-Generator", "druckfertiges PDF",
     one form of address (Sie / vous / usted), packs = "Pakete"; translate VAT (MwSt. / TVA / IVA);
     local price format (`29 €`, `19,90 €`). Full proofreading pass of de, fr, es.
  4. Add "Round 2" to `docs/agents/reports/C-02.md` with the fixes and CI Lighthouse numbers.
- **Review (round 2):** items 1 and 3 accepted. Still blocking: Lighthouse `/login` performance 0.93,
  LCP 3159 ms (passes on `main`). Compare the Lighthouse artifacts of this PR and `main`. Suspects:
  `language-switcher.tsx` pulls `@/modules/i18n` into the client bundle (pass ready-made URLs from the
  server, keep the client part minimal); the switcher renders twice (header and footer). Add CI
  Lighthouse numbers for all 5 pages to "Round 3".
- **Review (round 3):** the branch had conflicts with `main` (L-03, L-04, L-05, L-10 landed), so CI
  never ran on 1f6178b. Claude merged `main` into the branch (commit d70f821): your localized chrome
  and catalogs are kept, `main`'s content types, workspaces and legal text are kept. Pull the branch
  first (`git pull`), do not rebase. Still to do on the same branch:
  1. `pnpm test` fails: `catalogs.test.ts` needs de, fr, es for the new namespaces `messages/api`,
     `messages/hosted`, `messages/workspaces` (same quality bar as round 2).
  2. Move the English strings that came with L-05 into catalogs and translate them:
     `app/[lang]/create/create-form.tsx` (`contentIssueText` texts, "The code opens a simple page…"),
     `app/[lang]/create/done/page.tsx` (text for non-link codes, "Paid. Thank you!", "Sign in"),
     `app/[lang]/dashboard/code-card.tsx` ("Change content").
  3. CI must be fully green (check, e2e, Lighthouse ≥ 0.95 and LCP ≤ 2500 ms on all 5 pages). Add the
     CI numbers to "Round 4" in the report.
  4. Lighthouse on d70f821: `/login` passes now; `/create` fails with CLS 0.46 and performance 0.79
     because the taller form streams in under `<Suspense fallback={null}>`. Remove the shift without
     bringing back the duplicate form (same-height fallback or reserved height).

### C-03 · Dashboard search, folders and tags
- **Owner:** codex · **Status:** done (PR #39) · **Plan:** Т06 · **Due:** 23 Dec
- **Goal:** Pack buyers (10 or 50 codes) and agencies need to find codes fast.
- **May touch:** `app/[lang]/dashboard/` (list, code card, filters), `modules/codes` (new
  repository functions for folder/tag; no change to redirect fields or `syncEdge`), one new
  migration `supabase/migrations/<unique>_codes_folders_tags.sql` with RLS, `modules/portability`
  (add folder and tags columns to export), new `messages/dashboard/` namespace for new texts, tests.
- **Must not touch:** `modules/redirect`, `workers/`, `modules/billing`.
- **Acceptance criteria:**
  1. Search by name, slug and destination; results update as you type (debounced) and are
     server-filtered; with 500 codes the query is < 300 ms (add an index; show the `EXPLAIN` in the
     report).
  2. Folders (one per code) and tags (many per code): create, rename, delete (deleting a folder
     never deletes codes), filter by them.
  3. Folder and tags appear in CSV/JSON export.
  4. Archived codes still filterable and still redirect (ADR 0003 tests unchanged).
  5. Works at 360 px wide and with keyboard; e2e test for search and tag filter.

### C-04 · Structured data and technical SEO
- **Owner:** codex · **Status:** done (PR #41) · **Plan:** Т32 · **Due:** 24 Dec
- **Goal:** Organic traffic is the cheapest channel; Google must understand every page.
- **May touch:** `app/[lang]/**/page.tsx` metadata and JSON-LD only, new `app/_lib/seo.ts`,
  `app/robots.ts`, `app/sitemap.ts`, `app/[lang]/not-found.tsx`, `messages/*` (titles and
  descriptions only), tests.
- **Acceptance criteria:**
  1. JSON-LD: Organization (Axion Web Studio Ltd), Product with Offer €29 / €199 / €690 (EUR, VAT
     included), FAQPage where a FAQ is shown, BreadcrumbList on landing pages,
     SoftwareApplication on the home page. No fake ratings or reviews.
  2. Unique title (≤ 60 chars) and description (≤ 155 chars) per page and language; canonical on
     every page; `noindex` on dashboard, admin, login, report, done pages.
  3. robots and sitemap list only indexable pages, with hreflang.
  4. Unit test that validates every page's JSON-LD against required fields.
  5. Report lists the URL set to check in Google's Rich Results Test after deploy.

### C-05 · Languages, part 2
- **Owner:** claude (founder decision 22 Dec; Codex does not take it) · **Status:** done (#46, #48, #50, #52, #58, #60) · **Plan:** Т21 · **Due:** 27 Dec (moved from 24 Dec)
- Same rules and criteria as C-02 for Italian, Portuguese, Dutch, Polish, Ukrainian, Turkish.
  `LOCALES` ends as the 10 approved languages.
- **Review of draft #43 (Claude):** right call not to ship the M2M100 drafts. New plan:
  1. **Translate the catalogs yourself**, as you did for de/fr/es in C-02. Do not use an offline or
     online machine-translation engine. Legal page bodies stay English (ADR 0005); only the
     binding-English notice is translated.
  2. **One language per PR, in this order: it, pt, nl, pl, uk, tr.** Branch `codex/C-05-<lang>`,
     PR title `C-05-<lang>: <Language>`. Each PR adds all namespaces for that one language and
     registers only that locale. Start the next language only after the previous PR is merged.
  3. In the `it` PR first add `docs/i18n/glossary.md`: one row per key term (permanent code, pack,
     credit, short link, archive, refund, withdrawal, VAT, Business, Agency, scan, dashboard "My
     codes") with the chosen word in each of the 9 languages, and reuse it in every later PR.
  4. Self-check before opening each PR: placeholders, numbers, prices, refund and withdrawal
     wording, the paid-code promise and its three exceptions, help steps match the real UI labels.
     List any string you are unsure of in the report under "Questions for Claude".
  5. Claude reviews each PR by sampling the risky strings; a fluent human reviewer is asked for `uk` if available.
- Draft #43 is closed; its report stays in the branch history.

### C-06 · FAQ page and help center
- **Owner:** codex · **Status:** done (PR #42) · **Plan:** Т13 · **Due:** 25 Dec
- **Goal:** Answer buyers' doubts before they ask; fewer support emails, better conversion.
- **May touch:** new `app/[lang]/faq/`, new `app/[lang]/help/` (+ `[slug]`), new `messages/faq/`,
  `messages/help/`, home page FAQ block, footer links, and for SEO (since C-04) `app/_lib/seo.ts`
  (`INDEXABLE_PATHS`, FAQPage graph) and `messages/seo/` (titles and descriptions of the new pages).
- **Acceptance criteria:**
  1. `/faq` with 15–20 questions (what "lifetime" means and why it is believable, what happens if
     we close: ltqr.net handover plan from `/codex`, refunds per refund policy, packs, editing
     links, scans, privacy, invoices with VAT, subscriptions).
  2. `/help` with 20 short how-to articles (create, edit, style, print, packs, bulk CSV, export,
     invoices, report abuse…), each with steps that match the real UI.
  3. Every claim matches the code and legal pages; no invented numbers. FAQPage JSON-LD.
  4. All four current languages (en, de, fr, es): `catalogs.test.ts` and `modules/seo.test.ts`
     require every registered locale. Lighthouse mobile ≥ 0.95 stays green.

### C-07 · Small fixes
- **Owner:** codex · **Status:** done (#45) · **Due:** 25 Dec
- **May touch:** `modules/analytics/server/digest.ts`, `modules/analytics/domain/digest.ts`,
  `modules/notifications` (only to export what the digest needs), print sheet code in
  `app/_components/generator/` and `app/_lib/styled-download.ts`, tests.
- **Acceptance criteria:**
  1. Weekly digest email uses the branded blocks and footer of `modules/notifications` (same look
     as purchase emails); snapshot test.
  2. On the print sheet a code with a frame fits its sticker cell exactly (no ~20% overflow):
     scale the framed code to the cell; test with 3 frame styles.

### C-08 · /pricing: live subscription checkout
- **Owner:** codex · **Status:** done (PR #36) · **Plan:** Т18 · **Due:** 26 Dec
- **Goal:** Business and Agency can be bought on /pricing in 3 clicks, honestly described.
- **Read first:** `docs/adr/0009-subscriptions-and-entitlements.md`, `modules/billing/server/subscriptions.ts`,
  `modules/entitlements/domain/plans.ts`.
- **May touch:** `app/[lang]/pricing/` (page, plan-chooser, actions, plans), new
  `app/[lang]/pricing/done/page.tsx`, `messages/pricing/`, `app/[lang]/dashboard/page.tsx` (one
  "Subscription" block only, new file `app/[lang]/dashboard/subscription-card.tsx`), new
  `app/[lang]/dashboard/billing-actions.ts`, e2e test + `e2e/fake-stripe.mjs` (subscription mode).
- **Must not touch:** `modules/billing`, `modules/entitlements`, `app/api/stripe/`, migrations, `workers/`.
- **Acceptance criteria:**
  1. Business and Agency cards: "Subscribe" button per card, monthly/yearly toggle (yearly default),
     a required Terms checkbox (same wording pattern as /packs) that also asks to start the plan at once: "I accept the {terms} and the {refund}. Start my plan now; if I withdraw within 14 days I pay only for the days used." (Terms §5; `subscriptions.ts` stores it as `immediate_start_consent_at`). A server action calls
     `startSubscriptionCheckout({ plan, period, siteOrigin, user, consent: { termsVersion: site.termsVersion,
     acceptedAt }, successPath: "/pricing/done", cancelPath: "/pricing?canceled=1", locale })` and redirects to the
     returned `url` (it is the billing portal when the user already has a subscription). Paths stay without a
     language prefix; pass `locale` from a hidden `lang` form field (checked with `isLocale`), billing adds the prefix (L-06).
  2. `/pricing/done?session_id=…` calls `fulfillSubscriptionCheckout(sessionId)`: shows plan, period, next
     renewal date and "Go to my codes"; shows a "still processing, refresh in a minute" state when it
     returns null. `noindex`.
  3. Features listed per plan come from `DEFAULT_PLANS`/`getPlans()` (seats, included codes per month,
     clients, API per day): **no hard-coded numbers in copy**. Show the included codes as "N new permanent
     codes every month, yours to keep". Remove claims we do not have yet: "Your own domain on your codes" and
     "White-label domain" become "Coming in 2027" in muted text (honest copy rule).
  4. Partner stays "Talk to us" (mailto). The waitlist form stays only for Partner.
  5. Dashboard "Subscription" block: plan, status, renewal or end date, "Manage or cancel" button (server
     action → `openBillingPortal(userId, returnUrl)`), and for `past_due` a calm note to update the card.
     Text says cancelling never stops a code.
  6. FAQ answer "When do Business and Agency open?" replaced; e2e: subscribe with the fake Stripe →
     done page shows the plan. Lighthouse mobile ≥ 0.95 on /pricing.
- **Needs from Yevhen:** none (Stripe test prices and webhook events are set up by Claude/Yevhen in L-02).

### C-09 · Business features UI
- **Owner:** codex · **Status:** done (#49; round 2 by Claude) · **Plan:** Т17 · **Due:** 27 Dec
- **Goal:** A Business or Agency subscriber gets three things a code buyer does not: saved brand kits,
  longer stats with comparison, and a full export with scan history. Code buyers lose nothing.
- **Read first:** `docs/adr/0009-*.md` (entitlements), `modules/entitlements/index.ts`,
  `docs/adr/0010-workspaces.md` (`getAccountContext`: act on `account.accountId`, check permissions),
  `modules/qr-render` (`parseQrStyle`), `modules/analytics`, `modules/portability`.
- **Rules:** every gate is `getEntitlements(account.accountId)` + `can(e, "brand_kit" | "advanced_stats" |
  "full_export")` or `limitOf(e, "brandKits")`; never compare plan names. What is free today (7/30/90-day
  stats, CSV/JSON export, ZIP of codes, styles on every code) stays exactly as it is. Without the feature
  show one calm line and a link to /pricing, no disabled fake controls.
- **May touch:** new `modules/brand-kits/` (domain + server, own table only), one new migration
  `supabase/migrations/<unique timestamp>_brand_kits.sql`, `app/[lang]/dashboard/design-editor.tsx`,
  `app/[lang]/dashboard/actions.ts` (new actions only), new `app/[lang]/dashboard/brand-kits/`,
  `app/[lang]/dashboard/scans/`, `app/[lang]/dashboard/export-data/route.ts`, `modules/analytics`
  (new read functions only), `modules/portability` (new export parts only), new keys in
  `messages/code-style/`, `messages/data-export/`, new `messages/brand-kits/`, new `messages/scans`
  keys, unit tests, e2e.
- **Must not touch:** `app/[lang]/dashboard/page.tsx` and `code-card.tsx` (C-10 owns them; link to
  `/dashboard/brand-kits` from the design editor instead), `modules/codes` internals, `modules/billing`,
  `modules/entitlements`, `workers/`, existing migrations.
- **Acceptance criteria:**
  1. Table `brand_kits` (id, account_id, name ≤ 60, style jsonb, created_at, updated_at), RLS on, select
     policy for the account's members only; writes through server code with the service role. Style is
     stored only after `parseQrStyle` (logo size limits unchanged).
  2. `/dashboard/brand-kits`: list, create from a name + the style editor, rename, delete; "used of
     limit" from `limitOf(e, "brandKits")`; creating past the limit returns a clear error, server side.
  3. Design editor: "Save as brand kit" and "Apply brand kit" (select). Applying saves the code's style
     through the existing `saveDesign` path (so `modules/codes` + `syncEdge` stay the only writer).
  4. Stats page: with `advanced_stats`, extra periods 180 and 365 days, a "compare with previous period"
     line per total, and a CSV download of daily scans for the chosen period. Without it, the page is
     unchanged plus one line about the plan.
  5. `/dashboard/export-data`: with `full_export`, JSON adds `scans` (daily counts per code, all history)
     and `?format=scans-csv` returns code, short link, day, scans. Without it, output byte-identical to now.
  6. Unit tests: kit limit, style validation, period comparison math, export shape with and without the
     feature. e2e: a Business user (fake subscription as in the C-08 tests) creates a kit and applies it;
     a free user sees the note. Report lists the migration file name: Claude applies it to staging
     before merging.
- **Needs from Yevhen:** none.

### C-10 · Agency UI
- **Owner:** codex · **Status:** done (#54; round 2 by Claude) · **Plan:** Т19 · **Due:** 27 Dec
- **Goal:** An agency runs its team and its clients' codes from the dashboard, and hands a code to a
  client in two clicks.
- **Read first:** `docs/adr/0010-workspaces.md`, `modules/workspaces/server.ts`,
  `app/[lang]/dashboard/workspace-actions.ts` (all server actions exist; every rule is checked there).
- **May touch:** new `app/[lang]/dashboard/team/`, new `app/[lang]/dashboard/clients/` (+ `[id]`),
  `app/[lang]/dashboard/page.tsx` and `code-card.tsx` (account switcher, client filter and label,
  "Transfer" button; hide controls the role cannot use), `app/[lang]/dashboard/bulk/` and
  `app/[lang]/dashboard/export/` (use `getAccountContext` instead of `user.id`, check `codes.create`
  / `codes.read`), `messages/workspaces/` (new keys only), new `messages/dashboard-team/` if needed, e2e.
- **Must not touch:** `modules/workspaces`, `modules/codes`, `modules/billing`, migrations, `workers/`,
  `workspace-actions.ts` (ask in the report if an action is missing).
- **Acceptance criteria:**
  1. Account switcher in the dashboard header when `listAccountsForUser` returns more than one
     account (owner email + role); calls `switchAccountAction`.
  2. `/dashboard/team`: owner and members with role and state (joined / invited / expired), seats
     "used of limit", invite form (email + role), change role, remove, resend (= invite again). Without
     the `team` feature: a calm note and a link to /pricing, no form.
  3. `/dashboard/clients`: list with code counts, add, rename, archive/unarchive; `/dashboard/clients/[id]`
     shows that client's codes (`listCodesForOwner(accountId, { clientId })`) and a client report: scans
     of the last 30 days per code (`getScanTotals`), download as CSV and print-friendly page. Limit "used of
     limit"; without `client_workspaces` a note and link to /pricing.
  4. Code card: client select (assign / remove), "Transfer to someone" (owner only: email field,
     explains the code keeps working and becomes theirs), list of open transfers with cancel.
  5. Viewers see no edit, archive or counting controls; editors see no team/client management. Server
     errors from actions are shown as returned (`{ error }`). In someone else's account the credits bar
     shows that account's credits (`account.accountId`), and buy links only for the owner.
  6. e2e: owner on Agency (fake Stripe subscription) invites an email, the invited person signs in via
     Mailpit link and accepts on `/invite/…`, switches account and sees the owner's codes; a viewer cannot
     save a change. Lighthouse unaffected (dashboard is not in the Lighthouse set).
- **Needs from Yevhen:** none.

### C-11 · Tender batch
- **Owner:** claude (own thread, since 22 Dec; Codex skips it) · **Status:** done (#61) · **Plan:** Т22 · **Due:** 27 Dec
- Scope: 1,000 codes from credits in under a minute, ZIP of
  SVG/PNG + CSV + PDF report for the customer, through `modules/bulk` and `modules/codes`.

### C-12 · GS1 Digital Link generator (stretch)
- **Owner:** claude (own thread, since 22 Dec; Codex skips it) · **Status:** done (#59) · **Plan:** Т24 · **Due:** 28 Dec
- Scope: new `modules/gs1`, links pass the GS1 validator.

---

### C-15 · Whole-site check as a buyer
- **Owner:** claude (own thread "Проверить весь сайт глазами покупателя") · **Status:** done (#64, #67, #71–#75, #77) · **Due:** 25 Dec
- Asked by Yevhen 22 Dec: walk every page and flow as a customer, on phones (360–430 px), tablets and common desktop sizes, in all 10 languages where layout differs, and fix every bug found. One PR per group of fixes; Claude (this review thread) reviews and merges.
- After it: L-13 custom domains and L-07 R2 file storage, both before launch.

### C-14 · Credits paid by bank transfer (tender customers)
- **Owner:** claude (own thread "Добавить оплату по счёту") · **Status:** done (#62; accountant questions on VAT stay open, see report) · **Due:** 30 Dec
- Why: public bodies in tenders often pay by bank transfer against an invoice, but today credits come only from card packs and subscriptions (found in C-11).
- Likely shape: a Stripe invoice with bank transfer (customer balance), and credits added on `invoice.paid`, through `modules/billing` like the packs. Stripe test mode only.
- **Decided by Yevhen 22 Dec:** yes, accept payment by invoice.

### C-13 · Rewrite de, fr, es catalogs to native quality
- **Owner:** claude (same thread as C-05, after the six C-05 languages) · **Status:** done (#55, #56, #57) · **Due:** 29 Dec
- C-02 catalogs are largely raw machine translation. Rewrite every namespace in de, fr, es using
  `docs/i18n/glossary.md`: credits not "Kredit" (loan) in de, es breadcrumbHome not "Hogar",
  one consistent formal address (Sie / vous / usted). Hotfix PR #44 already fixed the inverted
  German pack promise and untranslated once/from. Must land before ads start on 1 Jan.
- Also (from C-05-it report): "€29" is hard-coded on home and landing pages in every language (read it
  from the price source instead); English pricing line "Never expires, never paused" ignores abuse
  pauses: reword honestly (e.g. "Never expires. Paused only for abuse.") in all languages.

### C-16 · Independent review of money, redirects and access rights
- **Owner:** codex · **Status:** done (#78; report `docs/agents/reports/C-16.md`) · **Due:** 27 Dec
- **Goal:** Claude wrote most of the payment, credit, subscription, redirect and access code. Before
  launch on 31 Dec a second, independent pair of eyes must look for real bugs there. This is a
  **review task**: you find and prove bugs; Claude fixes them.
- **Read first:** AGENTS.md, `modules/README.md`, ADRs 0003, 0006, 0007, 0009, 0010, 0011, 0014, 0015.
- **Review these areas:**
  1. Money: `modules/billing` (checkout metadata, webhooks, refunds, disputes, receipts, bank
     invoices, Managed Payments switch), `app/api/stripe`. Every paid order gives exactly one code or
     the right number of credits, also when Stripe sends the same event twice or out of order.
  2. Credits and plans: `modules/entitlements`, credit ledger, included codes per invoice. Credits can
     never go negative or be spent twice; ending a plan never removes credits or codes.
  3. Redirects: `modules/redirect`, `modules/codes` (`syncEdge`), `workers/redirect`, custom domains
     (`modules/domains`). An `active` or `archived` paid code never returns 404 or 410; only
     `blocked`, `refunded`, `disputed` stop a code (ADR 0003).
  4. Access rights: `modules/workspaces`, `modules/api` (keys, limits), `modules/admin`, and the RLS
     policies in `supabase/migrations/`. One customer can never read or change another customer's
     codes, credits, invoices, clients or keys, through the site, the API or Supabase directly.
- **May touch:** new test files only (`*.test.ts` next to the code under review, or new e2e specs),
  and `docs/agents/reports/C-16.md`.
- **Must not touch:** any non-test source file, any migration, the ADR 0003 tests
  (`modules/redirect/domain/resolve.test.ts`, `workers/redirect/src/index.test.ts`), CI config.
- **How to report a bug:** for each real bug, write a unit test that fails because of it. Put the
  failing test in the report as a code block (do **not** commit failing tests: `pnpm check` must stay
  green), with the file it belongs in, steps to reproduce, the impact (who loses what), and a severity:
  P0 (a paid code stops, money or data leaks to another customer), P1 (wrong money or credits),
  P2 (other). Tests you write for behaviour that is correct may be committed; they stay as guards.
- **Acceptance criteria:**
  1. The report has a section per area above, saying what you checked (files, functions) and what
     you found, including "no bug found" where that is the result.
  2. Every finding has a failing test or exact steps, impact and severity. No style comments, no
     refactor suggestions.
  3. Any committed tests pass; `pnpm check` and `pnpm build` pass.
- **Needs from Yevhen:** none.

### C-17 · Second reading of German and Spanish texts for meaning errors
- **Owner:** codex · **Status:** done (#84; report `docs/agents/reports/C-17.md`) · **Due:** 27 Dec
- **Goal:** Ads in Germany and Spain start 1 Jan. The de and es texts were rewritten by Claude (C-13)
  but no native speaker has read them yet. Find wrong meanings before customers do.
- **Read first:** `docs/i18n/glossary.md` (terms, Sie for de, usted for es, European Spanish).
- **Scope:** every `messages/*/de.ts` and `messages/*/es.ts`, compared with `en.ts` of the same
  namespace. Look only for: a sentence that says something different from English (above all
  prices, refunds, "never stops", what ends with a plan), a missing or extra condition, a wrong
  term against the glossary, mixed forms of address, English left untranslated, broken
  placeholders such as `{count}`.
- **May touch:** `messages/*/de.ts`, `messages/*/es.ts`, `docs/agents/reports/C-17.md`.
- **Must not touch:** `en.ts` files, any other language, any code, the glossary (propose glossary
  changes in the report instead).
- **Do not** machine-translate whole files again; change only what is wrong, one fix at a time.
  If you are not sure a change is better, leave the text and list it in the report.
- **Acceptance criteria:**
  1. Report has a table per language: namespace, key, old text, new text, reason (meaning error /
     term / address / untranslated / placeholder).
  2. A list of places you were unsure about, for a native speaker to decide.
  3. `pnpm check` and `pnpm build` pass; placeholders unchanged.
- **Needs from Yevhen:** none (a native speaker check is still planned before ads).

### C-18 · Accessibility check (WCAG 2.2 AA) of every page with axe in e2e
- **Owner:** codex · **Status:** done (#85) · **Due:** 28 Dec
- **Goal:** the quality bar says WCAG 2.2 AA on every page. Prove it with an automatic test that keeps
  guarding it, and fix what it finds.
- **Do:** add `@axe-core/playwright` as a **dev** dependency (give the reason in the report) and a new
  `e2e/accessibility.spec.ts` that runs axe with tags `wcag2a, wcag2aa, wcag21aa, wcag22aa` on: home,
  /create, /pricing, /packs, /login, /codex, /faq, /help and one article, /terms, /privacy,
  /refund-policy, /support, /developers, /gs1, one SEO landing page, a hosted page (`/qr/<slug>` of a
  vCard code), signed-in /dashboard, /dashboard/receipts, the team and clients pages; in English plus
  /de and /uk for home and /pricing; at 360 px and 1280 px. Also check by hand with the keyboard:
  the cookie banner, the language switcher, the generator style panel and the checkout buttons can be
  reached and used, and focus is always visible.
- **Fix** every violation in the page or component (layout, labels, contrast, roles). Texts go in
  catalogs. Do not disable an axe rule to get green; if a rule is a false positive, explain in the
  report and exclude only that one element with a comment.
- **May touch:** `e2e/accessibility.spec.ts`, `package.json`/`pnpm-lock.yaml` (dev dependency only),
  page and component files under `app/` for the fixes, `messages/*` for new labels (all 10 languages).
- **Must not touch:** `modules/billing`, `modules/redirect`, `workers/`, migrations, ADR 0003 tests,
  Lighthouse thresholds.
- **Acceptance:** the spec runs in CI and passes with zero violations; report lists each violation found
  and its fix; Lighthouse mobile stays ≥ 0.95; `pnpm check` and `pnpm build` pass.

### C-19 · Honest-claims and broken-link check of every public page in 10 languages
- **Owner:** codex · **Status:** done (#86, round 2) · **Due:** 28 Dec
- **Goal:** ads send strangers to these pages from 1 Jan. Every claim must be a checkable fact
  (AGENTS.md section 1) and no link may be dead.
- **Do:**
  1. A new e2e spec `e2e/links.spec.ts` that loads every URL in `/sitemap.xml` (all languages) and every
     internal link found on those pages, and fails on any status other than 200 (or an intended
     redirect), on a missing `<title>`/description, or on a wrong `hreflang`/canonical.
  2. Read every public page in English and list each claim (numbers, "never", "always", "free",
     comparisons, uptime, speed, "No. 1"-like wording). For each, say where in the code or ADR it is
     proven, or mark it unproven. Fix wording only when it is clearly false or unproven, in `en.ts`
     and all 9 other languages, with the same meaning; list the rest as questions.
  3. Check that prices on every page and language match `app/_lib/price.ts` and the Terms.
- **May touch:** `e2e/links.spec.ts`, `messages/*` (claim wording only), `docs/agents/reports/C-19.md`.
- **Must not touch:** code outside `e2e/`, legal pages' structure (wording fixes in catalogs only, and
  each listed in the report for Claude to check), ADR 0003 tests.
- **From C-17:** the English meta description of `landing.pages.qr-code-for-packaging` says "never
  switched off" without the ADR 0003 exceptions; de/es left it out. Fix the English source honestly and
  carry the same meaning into all 9 languages.
- **Acceptance:** the link spec passes in CI; the report has the claims table (claim, page, proof or
  "unproven", action); `pnpm check` and `pnpm build` pass.

### C-21 · Admin tables on phones: emails and links on one line
- **Owner:** codex · **Status:** done (#88) · **Due:** 26 Dec · **Asked by:** Yevhen, 24 Dec (screenshots
  from a 360–400 px phone: in Admin → Users, Orders and Codes the email and link columns are squeezed
  to a few characters and break every 4–5 letters, so one row takes up to nine lines).
- **Goal:** on a phone, every email address and link in the admin tables reads on one line, and the
  tables stay usable with one thumb.
- **Do:**
  1. In every admin table (Users, Orders, Codes, Invoices, Waitlist, Reports, and the Overview lists if
     they hold emails or links) stop emails, links, slugs and ids from breaking inside the value
     (`whitespace-nowrap`, no `break-all`/`break-words` on those cells).
  2. Let the table scroll sideways inside its own box (`overflow-x-auto` wrapper) instead of squeezing
     columns; the page itself must not scroll sideways. Keep the first column readable, for example
     sticky, if that is simple.
  3. A very long link or destination may be shortened with an ellipsis (`truncate` with a sensible
     max width), but the full value must stay reachable: as the link's `href`, and in a `title`
     attribute so it can be read on long-press or hover. Never shorten an email.
  4. Dates may wrap between date and time if that saves space; values themselves may not.
  5. **Also (Yevhen, 24 Dec):** remove the note under the Subscription block in the dashboard
     (`app/[lang]/dashboard/subscription-card.tsx`, the `{t.promise}` paragraph; text "Cancelling never
     stops a code. Your unused credits stay yours; only plan tools stop."). A customer who has just
     subscribed should not be nudged to think about cancelling. Delete the paragraph and the
     `promise` key of that block in `messages/pricing/*.ts` in all 10 languages. Keep the "Manage or
     cancel" button and every other promise text (/pricing, /pricing/done, help, codex, domains page).
  6. **Also (Yevhen's yes, 24 Dec):** rename the button "Manage or cancel" to "Manage subscription" in
     all 10 languages: `pricing` (`manage`), `emails` (`cta`), and the texts that name the button:
     `codex.rules.easyCancel.now` (must still say where to cancel and that it takes two clicks, e.g.
     "In My codes, "Manage subscription" opens the billing page where you cancel in two clicks. …") and
     the steps of the help article. The help article title and its SEO title keep the word "cancel"
     ("Manage or cancel a subscription") so people searching for it find it. In the renewal reminder
     email the body text must still say plainly that the customer can cancel there (EU auto-renewal
     rules); only the button label changes. Update any e2e test that clicks the button by its text.
- **May touch:** `app/[lang]/admin/**` page and component files (layout classes only), shared admin
  table styles if any, `app/[lang]/dashboard/subscription-card.tsx`, `messages/{pricing,emails,codex,help}/*.ts` (items 5–6
  only), `e2e/` (new spec), `docs/agents/reports/C-21.md`.
- **Must not touch:** admin actions and data loading (`actions.ts`, `_lib` data functions), the printed
  invoice document (`invoices/[id]/invoice-document.tsx`), modules, migrations, other pages.
- **Acceptance criteria:**
  1. New e2e test at 360 px width that signs in as an admin (use the existing admin e2e helpers) and,
     on Users, Orders and Codes, checks that an email cell and a link cell each render on one line
     (element height equal to one line height) and that `document.documentElement.scrollWidth` is not
     wider than the viewport.
  2. Screenshots at 360 px of Users, Orders, Codes, Invoices and Waitlist before and after, listed in
     the report.
  3. Desktop (1280 px) layout unchanged apart from no-wrap values.
  4. The axe accessibility spec (C-18) still passes; `pnpm check` and `pnpm build` pass.
- **Needs from Yevhen:** none.

### C-22 · Compact "My codes", exactly as the approved mockup
- **Owner:** codex · **Status:** done (#89) · **Due:** 27 Dec · **Asked by:** Yevhen, 24 Dec. He went through
  the mockup round by round, approved it, and wants it built **exactly**.
- **Why:** with one code the page is almost four phone screens long, the first code starts after nearly
  two screens, and one code card is taller than a screen. In the mockup the same page is about 3.5 times
  shorter.
- **Read first, in this order:**
  1. `docs/design/compact-style.md`: rules for buttons, quiet links, icons and rows.
  2. `docs/agents/specs/C-22/README.md`: the exact specification. It is part of this card.
  3. `docs/agents/specs/C-22/mockup.html` (open it in a browser at 393 and 360 px) and `screens/`.
- **Do:** build the shared parts (`app/_components/icon.tsx`, `quietLinkClass` in `chrome-classes.ts`),
  then the page as the specification says, section by section.
- **The founder's own decisions, not open for change:** block order as today; no download button on a
  closed card; inside an open card "Download PNG", "SVG" and the "PDF and print" row, no format menu; a
  large QR (300 px); links without underline, short and calm; nothing about cancelling in the plan block.
- **May touch:** `app/[lang]/dashboard/{page,code-card,credits-bar,organization,subscription-card,your-data,design-editor}.tsx`,
  the form components shown inside a code card (`dashboard/team/workspace-controls.tsx`,
  `dashboard/domains/domain-forms.tsx`: layout only), new files next to them, `app/_components/icon.tsx`,
  `app/_components/chrome-classes.ts`, `app/_components/code-picture.tsx` and
  `generator/download-bar.tsx` (only optional props, default look unchanged), `messages/**` (new keys and
  the texts that name the changed buttons, 10 languages), `e2e/`, `docs/agents/reports/C-22.md`.
- **Must not touch:** server actions and data loading, `modules/`, `workers/`, `supabase/`, other pages
  (they are C-23 and C-24), the specification files.
- **Acceptance criteria:** section 12 of the specification, every point, and all existing e2e specs. The
  report goes through sections 1–11 of the specification one by one with "done" and the proof, and lists
  every visible difference from `screens/`.
- **Needs from Yevhen:** none.

### C-23 · New look of the account, part 1: shared parts and Team
- **Owner:** codex · **Status:** done (#95) · **Due:** 27 Dec · **Asked by:** Yevhen, 26 Dec (he approved the
  mockups of all sections, and asked that Codex builds and Claude checks).
- **Goal:** the Team page looks and works like the approved mockup, and the header, sheet and menu it
  needs are ready for the next sections.
- **Read, in this order:** `docs/agents/specs/C-23/README.md` (rules and shared parts), `team.md`,
  `team-texts.json`, then `mockups/Main`, `TeamInvite`, `TeamMember`, `TeamRemove`, `TeamDesktop` and
  `screens/1-team.png`. They are part of this card. `docs/design/compact-style.md` does not apply here.
- **May touch:** `app/[lang]/dashboard/team/**`, new files in `app/_components/account/`,
  `app/_components/icon.tsx`, `chrome-classes.ts`, `site-chrome.tsx` (only the optional `languages` prop of the
  footer), `globals.css` (additions), `messages/dashboard-team/**`, `messages/site-chrome/**`, `e2e/`,
  `docs/agents/reports/C-23.md`.
- **Must not touch:** server actions, `modules/`, `workers/`, `supabase/`, other pages, public pages, the
  specification files.
- **Acceptance criteria:**
  1. Everything in `team.md` and sections 1 to 4 of `README.md`, for every role and state.
  2. Nothing that was possible on the page before is lost.
  3. The tests listed in `team.md` exist and pass; no old check is removed or weaker.
  4. Pictures of every state at 360 and 1280 px are attached by the e2e spec. Claude compares them with the
     mockup and may push small look fixes to the branch.
  5. `pnpm check` and `pnpm build` pass.

### C-25 to C-30 · New look of the account, the other sections
- **Owner:** codex · **Status:** C-25 done (#97); C-26 done (#98); C-30 done (#100); C-27 done (#102); C-28 done (#106); C-29 done (#108, 27 Dec); all new-look cards are done. One card at a time: Claude writes the exact file in
  `docs/agents/specs/C-23/` and sets the card to `ready` after the one before is merged. Do not start earlier.
- C-25 Clients and Own domain (files `clients.md`, `domain.md`, `clients-domain-texts.json`; may touch those two
  routes, their catalogs and e2e; everything else as in C-23) · C-26 Brand kits and API (files `brand-kits.md`, `api.md`, `kits-api-texts.json`; may touch
  those two routes, `app/_components/style/` without any visible change elsewhere, `sheet.tsx`, their catalogs and e2e) · C-27 Many codes, Scans and Receipts (files `many-codes.md`, `scans.md`, `receipts.md`, `bulk-scans-receipts-texts.json`; may touch `dashboard/bulk`, `dashboard/scans`, `dashboard/receipts`, `modules/bulk/server` as `many-codes.md` says, their catalogs and e2e; no change to the printed receipt, billing or analytics logic) ·
  C-28 After purchase, invitation and transfer pages (files `after-purchase.md`, `after-purchase-texts.json`; its section "Files" says what may be touched) · C-29 Admin (files `admin.md`, `admin-texts.json`; its section "Files" says what may be touched) · C-30 My codes, **right after C-26**
  (files `codes.md`, `codes-texts.json`; may touch `app/[lang]/dashboard/*.tsx`, the new route `dashboard/codes/[id]`, the read-only function and the
  `revalidatePath` lines named in `codes.md`, `app/_components/account/`, `workspace-controls.tsx`, `domain-forms.tsx`, `app/_lib/seo.ts` (one line), the catalogs of the texts it uses, and e2e).
- The printed receipt and invoice documents do not change.

### C-31 · New look: the account menu
- **Owner:** codex · **Status:** done (#111, 27 Dec) · **Asked by:** Yevhen, 27 Dec: in the menu it is not clear what is text and what is a link.
- **Specification:** `docs/agents/specs/C-23/account-menu.md`, `account-menu-texts.json`; its section "Files" says what may be touched. The icons and the `row` prop of the language switcher are already on `main`.
- **Acceptance criteria:** the "Tests" section of the specification; every criterion of C-23 (roles, ten languages, axe, pictures at 360 and 1280 px, `pnpm check`, `pnpm build`).

### C-24, C-32, C-33 · New look of the public pages
- **Owner:** codex · **Status:** C-24 done (#114, 27 Dec); C-32 done (#115); C-33 done (#116), one card at a time, in this order. **Approved by:** Yevhen, 27 Dec, after seeing the mockups. This replaces the older card "compact style on every public page".
- **Specification:** `docs/agents/specs/C-24/README.md` first, then `home.md` (C-24), `pricing.md` (C-32), `help.md` (C-33) with their texts. Each has the sections "Files" and "Tests".
- **Acceptance criteria:** the rules in the README and the tests of the card; Lighthouse mobile 0.95 or higher on the five pages in CI with no lower threshold; pictures of every state attached; Claude compares them with the mockup and may push small look fixes.
- The other public pages change only as `home.md`, section 6, says. Their new look is C-34 to C-36.

### C-34, C-35, C-36 · New look of all other public pages
- **Owner:** codex · **Status:** C-34 done (#118, 27 Dec); C-35 done (#119, 27 Dec); C-36 done (#120, 27 Dec). **Approved by:** Yevhen, 27 Dec, after seeing the mockups of all pages.
- **Specification:** `docs/agents/specs/C-34/README.md` first (it builds on `C-24/README.md`), then `buy.md` (C-34), `landing.md` (C-35), `rest.md` (C-36) with their texts. Each has the sections "Files" and "Tests".
- **Acceptance criteria:** as for C-24, C-32 and C-33. C-34 carries the purchase: every old check of buying, credits and consent stays.
- **Phrase in the terms** (`rest.md`, section 6): approved by the founder, 27 Dec 2026 ("your plan" instead of "Manage"). Change it in C-36.

### C-37 to C-44 · A page behind the code, requests, booking, and where buyers come from
- **Owner:** codex · **Status:** C-37 done (#140, merged 29 Dec); C-38 done (#139); C-39 done (#141, merged 29 Dec); C-40 done (#144, merged 29 Dec, form behind PAGE_FORMS, off in production); C-41 done (#145, merged 30 Dec); C-44 done (#147, merged 30 Dec; PAGE_FORMS still off until the founder says go); C-42 done (#149, merged 31 Dec; each CRM stays invisible until its keys are in Vercel); C-45 done (#152, merged 31 Dec; round 3 test fix by Claude); C-43 done (#153, merged 31 Dec; invisible until GOOGLE_CALENDAR_ or MICROSOFT_ keys are in Vercel, testers via CALENDAR_TESTER_ACCOUNT_IDS, CALENDAR_PUBLIC=on after provider review). **Asked by:** Yevhen, 28 Dec 2026, who approved the mockups the same day. He wants it as fast as good work allows.
- **Goal:** a scan can open a page we make for the owner, with a contact form, booking and CRM in Business and Agency; and Yevhen sees which promotion brings orders.
- **Read:** `docs/agents/specs/C-37/README.md` first, every time, then the file of the card: C-37 `analytics.md`, C-38 `page.md`, C-39 `editor.md`, C-40 `form.md`, C-41 `connections.md`, C-42 `crm.md`, C-43 `booking.md`, C-44 `launch-texts.md`. Pictures in `screens/`, drawings in `art/`, words in ten languages in `texts/`.
- **One card, one session, one PR.** C-37 and C-38 share no files, so two sessions may do them at the same time. C-44 and C-42 may run at the same time too: C-44 leaves `messages/{connections,requests}`, `modules/connections` and `app/[lang]/dashboard/**` alone, C-42 leaves prices, help, legal and search pages alone. All others go one after another.
- **May touch / must not touch:** the section "Files" of the card. ADR 0003 and its tests stay as they are; prices, amounts and payment steps do not change.
- **Acceptance criteria:** the section "Tests" of the card; the rules in section 4 of the README; `pnpm check`, `pnpm build`, full e2e and Lighthouse mobile 0.95 or higher; pictures of every state at 360 and 1280 px in the e2e report. Claude compares them with the mockup, applies the migration to staging before the merge and may push small fixes.
- **Needs from Yevhen** (the card is built and merged without it, the feature stays invisible until then):
  - C-37: `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-5QTELFDW1D` in Vercel, Production only, after the merge; in Google Analytics switch off "Page changes based on browser history events" under Enhanced measurement.
  - C-38: after the merge run the GitHub action "Deploy redirect and scan workers" for production. C-39 is merged only after that.
  - C-41: `CONNECTIONS_KEY` in Vercel. C-44: his yes to the legal texts, then `PAGE_FORMS=on`.
  - C-42 and C-43: developer accounts at the chosen CRMs, a Google Cloud and a Microsoft Entra app; Claude gives the steps when the card is near.

### C-45 · "My link" or "Landing page": one clear choice on the code's page
- **Owner:** codex · **Status:** ready · **Asked by:** Yevhen, 31 Dec 2026. He could not find the button, did not understand the words "Open a page we make for you instead", suggested "landing page", and wants to find and switch it easily. This text replaces the first version of the card from the same day.
- **Goal:** on the page of a code the owner sees both possibilities at once, which one opens now, and changes it with one tap and one question, in both directions.
- **Read:** `docs/agents/specs/C-37/editor.md` section 2, `docs/agents/specs/C-23/README.md` (look), `app/[lang]/dashboard/codes/[id]/{page,code-detail}.tsx`, and the two rows "What should the code open?" in `app/[lang]/create/create-form.tsx`, which are the pattern for the look.
- **Texts:** `docs/agents/specs/C-37/texts/link-or-page.json`, ten languages, for `messages/page-editor`: `kind.page` and `kind.pageHint` replace the present ones, `choose` is new, in `switch` the keys `title` and `confirm` are replaced and `back`, `backText`, `backConfirm` are new; `switch.text` stays; delete `switch.toPage` and `switch.toLink`. Copy them as they are.
- **May touch:** `app/[lang]/dashboard/codes/[id]/{page,code-detail}.tsx`, `messages/page-editor/*` (only `kind`, `choose`, `switch`), `messages/help/*` and `messages/landing/*` (only the quoted old name of the choice, see 6), e2e specs, the report.
- **Must not touch:** `page-actions.ts`, `dashboard/actions.ts`, the editor, `modules/`, database, `scripts/e2e-scope.mjs`, `app/[lang]/dashboard/{connections,requests}/`. C-43 may run at the same time and leaves `codes/[id]/{page,code-detail}.tsx` and the three text blocks above alone.
- **Do:**
  1. For a link code or a page code that the person may edit (active or archived), replace the row "Opens" by a group with the heading `kind.question` and two rows, link first, page second. Same place, same width, look of the two rows on `/create`: icon, name, second line, tick and `aqua-soft` on the chosen one.
     - `choose.link`; second line: the saved link, or `choose.linkEmpty`.
     - `choose.page`; second line: `choose.pageHint`.
     - The chosen row also shows `choose.now` as text (never colour alone) and the present "Edit" button with its present `data-testid` (`edit-code` or `edit-page`) and behaviour. "Edit" stands beside the row's button, never inside it.
  2. Tap on "Landing page" while the link is chosen: the present question sheet with `switch.title`, `switch.text`, `switch.confirm`. After the yes: `makePage`, then the editor, as today. A page made earlier comes back with all its content; the database already keeps it.
  3. Tap on "My link" while the page is chosen: a sheet with `switch.back`, `switch.backText`, the saved link as text and `switch.backConfirm`. The yes saves the old link through the present `saveCode` with all its checks and stays on the code's page. If there is no saved link, or it fails the checks, open the known link form with the message instead.
  4. Tap on the row that is already chosen does nothing. Nothing ever changes without the question. Closing a sheet returns the focus to the row that opened it.
  5. Remove the old text button from the "Edit" sheet and "Open a link instead" from the dots menu, so there is one place for this. Wi-Fi, contact and other hosted kinds, viewers, and blocked, refunded or disputed codes keep today's "Opens" row without the choice.
  6. Help and search pages quote the old name of the choice ("choose A page we make for you", in `messages/help/*` and `messages/landing/*`, ten languages). Put the new `kind.page` there, in the quotation marks of that language, and change nothing else in the sentence.
- **Acceptance criteria:**
  1. Both rows and the current state are visible without opening anything at 360 and 1280 px; no sideways scrolling; long links wrap or shorten; checked in de, nl, uk and tr.
  2. e2e: link to page to link again without typing the link; the scan opens the right thing after each change; slug, printed picture and page content stay the same; closing each question changes nothing and returns the focus.
  3. e2e: a page code bought as a page (no link yet) shows `choose.linkEmpty`, and "My link" opens the link form.
  4. e2e: no choice for a Wi-Fi code and for a viewer; the old button and the old menu entry are gone.
  5. A screen reader hears the question, both names and which one is chosen (`aria-pressed` as on `/create`); everything works with the keyboard; axe finds nothing new.
  6. `/create` shows the new name and hint, and no text on the site quotes the old name of the choice.
  7. `pnpm check` and `pnpm build` pass; ADR 0003 tests untouched. Pictures at 360 and 1280 px of both states and both questions in the e2e report.

### C-46 to C-48 · One clear choice of what a code opens
- **Owner:** codex · **Status:** C-46 ready; C-47 and C-48 queued, one after another. **Asked by:** Yevhen, 1 Jan 2027, who approved the mockup the same day.
- **Goal:** instead of one long page editor the owner sees five tiles on the code's page (Link, Form, Booking, News, Payment), sets up only the chosen one, and the scan changes only when they save. Printed codes and pages made earlier keep working unchanged.
- **Read:** `docs/agents/specs/C-46/README.md` completely, then `docs/agents/specs/C-37/README.md` section 4, ADR 0003, 0006, 0007, 0012, 0018. Pictures in `screens/`, words in ten languages in `texts/purpose.json`: copy them as they are; for C-48 `texts/words.json` and section 10.
- **May touch / must not touch:** section 8 of the README. `modules/redirect`, `workers`, `modules/billing` and the ADR 0003 tests stay as they are.
- **Acceptance criteria:** section 7 of the README for the card; `pnpm check`, `pnpm build`, full e2e (label `full-e2e`) and Lighthouse; pictures of every state at 360 and 1280 px.
- **Before the merge of C-46:** Claude applies the migration to staging. **Needs from Yevhen:** one real payment link each from Revolut and SumUp, if he wants them in the list; the card does not wait for it.

### C-20 · Second reading of fr, it, pt, nl, pl, tr texts for meaning errors
- **Owner:** codex · **Status:** done (#87) · **Due:** 29 Dec
- Same rules, scope and acceptance as C-17, for `messages/*/{fr,it,pt,nl,pl,tr}.ts` (pt = European
  Portuguese, fr = vous; see glossary). One PR for all six is fine; the report has one table per
  language. Uk is skipped: the founder has read it.

## Claude tasks (Codex: do not touch these areas while in progress)

- **L-01 `entitlements`** — `modules/entitlements/`, its migration, plan table (in review; limits
  are configurable in `plan_limits`, founder decides the included codes, Е13).
- **L-02 subscriptions** — `modules/billing/`, `app/api/stripe/`, billing migrations.
- **L-03 workspaces** — `modules/workspaces/`, its migrations, RLS, `app/[lang]/invite/`, `app/[lang]/transfer/`,
  `app/[lang]/dashboard/workspace-actions.ts`, account context in dashboard actions (PR #27).
- **L-04 API v1** — `modules/api/`, `app/api/v1/`, `app/api/cron/api-webhooks/`, `app/[lang]/developers/`,
  `app/[lang]/dashboard/api/`, `messages/api/` (PR #28).
- **L-05 paid codes of every type** — `modules/codes`, `app/[lang]/create/`, `app/qr/[slug]/`, dashboard
  `actions.ts` and `code-card.tsx` (content editing), `app/_lib/dynamic-content.ts`, `messages/hosted/` (PR #29).
- **L-06 language prefixes** — `modules/billing/server/checkout.ts`, dashboard links.
- **L-07 R2** — storage for logos/print files, `app/_lib/logo-upload.ts`.
- **L-08 monitoring** — `docs/runbook.md`, health checks, alerts.
- **L-09 codex rules** — `app/_lib/codex.ts`, `messages/codex/`, analytics switch.
- **L-10 legal and support promise** — `app/[lang]/terms|privacy|refund-policy|support`, `messages/support`, `messages/codex` (support line).
- **L-11 security and load** — review across modules, staging Worker only.
- **L-17 fix C-16 findings** — `modules/billing`, `modules/codes`, `modules/bulk`, `app/qr/[slug]`,
  `app/[lang]/create/done`, `modules/workspaces`/`modules/api` (limit race). Each finding gets the
  report's failing test committed as a passing regression test. P0 first (F01 stale dispute event,
  F02 swallowed DB errors, F08 ownerless paid codes 404, F09 stale edge retry, F10 old checkout shows
  transferred code). Codex: do not touch these files while L-17 is in progress.
- **L-12 production switch** — env, Supabase, Stripe live, regression, go/no-go report. **On hold** since
  23 Dec: the founder starts it with an explicit command; no paid services or live payments before that.
  - Before go/no-go: one full e2e run of the whole site on the release commit (Actions → "E2E and
    Lighthouse" on `main`, or a PR with the label `full-e2e`), all green, Lighthouse included. Pull
    requests with only visual changes run a short set since 28 Dec, so this run is the final check.
  - R2 step (with the switch to the production database): in Vercel Production set `R2_BUCKET` from
    `lifetimeqr-files-staging` to `lifetimeqr-files`, add `R2_ENDPOINT` = the bucket's EU S3 endpoint
    (`https://<account id>.eu.r2.cloudflarestorage.com`, shown in the bucket settings), redeploy. Apply
    migration `logo_files` to the production database. Then: `/api/health` shows files "ok"; run
    `/api/cron/files` once with a logo saved; `logo_files.r2_bucket` says `lifetimeqr-files`. The current
    Cloudflare token is not yet tested on the EU bucket; if it fails, logos keep working from the database.
- **L-13 custom domain** — Cloudflare for SaaS, `workers/redirect`.
- **L-14 prerender clock bug** — `modules/auth/server/session.ts`: production logs show "unstable value
  Date.now() while prerendering" on /dashboard, /dashboard/bulk, /dashboard/receipts,
  /dashboard/scans/[id], /create, /packs (Supabase `_loadSession`). Fix: `await connection()` before
  the Supabase client reads the session.

### L-18 · Online "cancel contract" function (Consumer Rights Act 2022, s. 115A)
- **Owner:** claude · **Status:** done · **Due:** before live payments (condition of L-12) · **Found by:** Claude, 25 Dec.
- **Why:** s. 115A, in force since 30 June 2026, requires an online cancellation function wherever a consumer has a right to cancel a distance contract. Our Terms offer only email for the 14-day withdrawal from plans and from unused pack credits. Source: https://revisedacts.lawreform.ie/eli/2022/act/37/section/115A/revised/en/html (read the exact wording before building).
- **Scope:** a clearly labelled function, reachable without an account where the law asks for it, covering plan withdrawal within 14 days (pay only for the days used) and refund of unused pack credits; an on-screen and email confirmation with date and time; admin view of requests. Reuse existing refund and credit logic (settlement, refunds stop only that order's codes; ADR 0003 untouched).
- **Done when:** e2e for both paths, Terms and refund policy point to the function in 10 languages, and the founder has approved the legal wording.

### L-19 · Review invitations through Trustpilot
- **Owner:** claude · **Status:** done (#129, 28 Dec) · **Asked by:** Yevhen, 28 Dec.
- **Checked:** a real trial invitation reached the inbox on 28 Dec, confirmed by Yevhen.
