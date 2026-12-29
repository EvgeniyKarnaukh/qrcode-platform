# C-44 · Exact legal wording

Written by Claude, 29 Dec 2026. **Needs the founder's yes before C-44 is merged**; status in `BACKLOG.md`. English only, as the legal pages are today. Copy it word for word. If the code does something else than a sentence here says, stop and report it: the text must be true.
Raise `termsVersion` and `privacyVersion` to the day of the merge.

## Part A: with C-44

### `/terms`
**Section 1**, replace the item "Hosted pages":
> **Hosted pages.** A permanent code can open a page that we host for you: a contact card, Wi-Fi details, a text, or a page about your business with a picture, buttons and opening hours. What you put on it is shown to anyone who scans the code. The page is part of the code and costs nothing extra.

**Section 1**, new item after "Your own domain":
> **Contact form, booking button and connections.** With Business and Agency, your page can have a contact form and a button to your booking service, and we can pass requests on to services you connect, such as Zapier or Make.

**Section 4**, item "What ends with the plan", add at the end:
> The contact form and the booking button disappear from your pages, and connections pause. The pages themselves stay. Requests you already received stay in your account, where you can read, download and delete them.

**Section 9**, new items in the list:
> - a page that pretends to be another person, company, bank or public body;
> - asking visitors, on a page or in a form, for passwords, card or bank details, or copies of identity documents;

**Section 11**, new paragraph after the first:
> You decide what happens to requests sent through your contact form. You are the one who must answer them, use them only for the purpose people wrote to you for, and respect data protection law. We keep each request for up to 24 months, unless you delete it earlier. A service you connect receives requests on your instruction; your agreement with that service covers what it does with them.

### `/privacy`
**What we keep, and why**, replace the item "Hosted pages":
> **Hosted pages**: what you put on a contact card, Wi-Fi, text or similar page, or on the page about your business, including photos and logos you upload. It is shown to anyone who scans the code. We remove the place and time that phones save inside photos. Legal basis: contract.

New item after it:
> **Connections**: the services you connect, their addresses and access keys, which we store encrypted. Legal basis: contract.

New heading after "What we keep, and why": **If you write to a business through one of our pages**
> The business named on the page receives your request and decides how it is used. It is the controller; we pass the request on and store it for the business. We process your name, your phone number or email address, your message, a preferred date if you give one, the page and the time. To stop abuse of the form we keep a scrambled form of your IP address for up to 24 hours; legal basis: our legitimate interest in keeping the form safe. We delete a request after 24 months at the latest, or earlier when the business deletes it. If the business has connected another service, such as a CRM, the request is sent there on its instruction. To see, correct or delete your request, write to the business first. If it does not answer, write to us and we will help. A page opened by a scan sets no cookies and has no analytics.

**How long we keep it**, new items:
> Requests sent through a contact form: up to 24 months, or until the account holder deletes them.
> Photos and logos on your pages: while a page uses them, then up to 31 days.
> Connections: until you disconnect them or delete your account.

### `/dpa`
**Section 1, Purpose**, replace by:
> running your account: storing and showing your codes, hosted pages and scan statistics, receiving, storing and passing on requests from your contact forms, giving your team access, sending invitations, and serving your API and webhooks.

**Data**, add at the end:
> what visitors send through your contact form: name, phone number or email address, message, preferred date, and the time and page.

**People concerned**, add at the end:
> and visitors who write to you through your page.

**Duration**, add at the end:
> Requests from contact forms are deleted after 24 months at the latest, or when you delete them.

**Section 2**, add at the end:
> Connecting another service, such as Zapier, Make or your CRM, is an instruction to send requests there. That service works for you, not for us. It is not our sub-processor, and your own agreement with it applies.

The sentence about special categories stays and gets: "or ask for it in a form".

## Part B: when a direct calendar or CRM goes live (C-42, C-43)

Not part of C-44. The page must stand on the live site **before** the founder starts Google's check, because Google reads it. Add it in the card that is finished first, and name only services that are switched on.

### `/privacy`, new heading "Your connected calendar"
> If you connect a Google or Outlook calendar, we use it only for the booking button on your page. We read the names of your calendars, so you can choose one, and the times when you are busy, so nobody books a time that is taken. We do not read titles, descriptions or guests of your events. We add the bookings made on your page and change or remove those same bookings. We keep busy times for up to 60 seconds. We store the access key encrypted until you disconnect; then we delete it and cancel the access.
>
> We do not sell this data, use it for advertising, or use it to train artificial intelligence. Nobody here reads it, unless you ask us for help and agree, or security or the law requires it.
>
> The use of information received from Google Workspace scopes will adhere to the [Google User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

The last sentence is Google's own sample ([Workspace user data policy](https://developers.google.com/workspace/workspace-api-user-data-developer-policy)); check it again on the day.

### `/privacy`, in "If you write to a business…"
> If you book a time, we also process the service, day and time you chose, and send you an email with a link to change or cancel. The booking is written into the calendar of the business. We delete it 24 months after the visit at the latest.

### `/dpa`
Data: "and bookings: name, email address, service and time." Purpose: "taking bookings into the calendar you connect". Section 2, the added sentence also names the calendar.
