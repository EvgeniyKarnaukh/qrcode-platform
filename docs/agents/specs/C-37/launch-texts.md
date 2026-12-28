# C-44 · Prices, help, legal texts and pages for search engines

Comes when C-41 is merged. **Claude adds `texts/launch.json` in ten languages and the exact legal wording before this card becomes `ready`**, because the words may promise only what is live on that day. This file fixes the scope.

1. **Prices.** One code: "A page for your code, no website needed". Business and Agency: contact form with requests, Book button, connection to a CRM. From `planFeatures`, by entitlement key, as today. Nothing that waits for Google, Microsoft or a marketplace is named as available.
2. **Three pages for search engines** with the existing `LandingPage` template and all it brings (sitemap, languages, structured data): `/qr-code-landing-page`, `/qr-code-contact-form`, `/qr-code-for-appointments`. Each opens on a picture of the finished page and the button to `/create?kind=page`. Real answers, no invented customers.
3. **Help:** make a page; use your own photo; receive requests; connect Zapier or Make; connect a booking page; what happens when the plan ends.
4. **Legal, English, read by Claude and approved by the founder:**
   - `/dpa`: requests and bookings of visitors, categories of data, 24 months, sending on to services **the customer** connects (these are the customer's own providers, not our sub-processors).
   - `/privacy`: pages, forms, calendar data. Google's required statement on limited use of data from its APIs, before its check begins.
   - `/terms`: what may not stand on a page or be asked in a form; page stays, form and booking end with the plan.
5. Then `PAGE_FORMS=on` in production.

Tests: as for C-35 (every text in the HTML of the server, ten languages), links spec, claims checked against entitlements, Lighthouse for one new page in the report.
