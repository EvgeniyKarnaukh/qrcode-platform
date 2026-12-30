# C-44 · Prices, help, legal texts and pages for search engines

Comes when C-41 is merged. Texts in ten languages: `texts/launch.json`. Legal wording: `legal.md`, part A. The words may promise only what is live on that day: they name Zapier, Make and a booking link, no direct calendar and no direct CRM.

1. **Prices.** `pricing.page` joins the list `packs.included`; the other three keys join `subs.features` under their entitlement keys. One code: "A page for your code, no website needed". Business and Agency: contact form with requests, Book button, connection to a CRM. From `planFeatures`, by entitlement key, as today. Nothing that waits for Google, Microsoft or a marketplace is named as available.
2. **Three pages for search engines** with the existing `LandingPage` template and all it brings (sitemap, languages, structured data): `/qr-code-landing-page`, `/qr-code-contact-form`, `/qr-code-for-appointments`. Each opens on a picture of the finished page and the button to `/create?kind=page`. Real answers, no invented customers.
3. **Help:** `help.<slug>`, six articles, in the group "Getting started" or "Account and safety" as fits, with links between them. They quote buttons: compare every quoted label with the live catalogs and correct the article if a label differs. Topics: make a page; use your own photo; receive requests; connect Zapier or Make; connect a booking page; what happens when the plan ends.
4. **Legal, English**, word for word from `legal.md`, part A, once the founder has said yes. In short:
   - `/dpa`: requests and bookings of visitors, categories of data, 24 months, sending on to services **the customer** connects (these are the customer's own providers, not our sub-processors).
   - `/privacy`: pages, photos, connections, forms. The calendar part and Google's statement are part B and not in this card.
   - `/terms`: what may not stand on a page or be asked in a form; page stays, form and booking end with the plan.
5. Then `PAGE_FORMS=on` in production.

Tests: as for C-35 (every text in the HTML of the server, ten languages), links spec, claims checked against entitlements, Lighthouse for one new page in the report.

**Files.** May touch: `app/[lang]/{pricing,help,terms,privacy,dpa}/**`, the three new page folders, `app/_components/landing/**`, `app/_lib/{seo,site}.ts`, `messages/{pricing,help,landing}/**`, the sitemap, e2e. Must not touch: `modules/connections`, `app/[lang]/dashboard/**`, `messages/{connections,requests}` (C-42 may be open), prices, amounts, checkout.
