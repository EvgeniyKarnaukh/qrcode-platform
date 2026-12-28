# C-43 · Booking in the owner's own calendar

Screens: `1-…`, phones 4 to 6; `4-…`, phones 2 and 3. Mockup: `hair`, `hairWho`, `hairOk`, `ask`, `done`. Texts: Claude adds `texts/booking.json` (namespace `booking`) before the card becomes `ready`. Behind `GOOGLE_CALENDAR_CLIENT_ID`/`_SECRET` and `MICROSOFT_CLIENT_ID`/`_SECRET`; each without keys is not shown. The founder starts Google's and
Microsoft's checks as soon as this works on a preview. Until then only accounts he lists as testers can connect.

## 1. Connecting
- OAuth as in `crm.md`, "Common". One calendar connection per account.
- **Google:** the smallest rights that work: `calendar.events.owned` (make and remove events), `calendar.freebusy` (when busy), `calendar.calendarlist.readonly` (choose the calendar). Offline access. The app reads **no titles and no guests** of existing events, only busy times; the privacy texts say so and it must be true. In "Testing" Google ends the connection after 7 days: treat it as `broken`, not as a fault.
- **Microsoft Graph:** `Calendars.ReadWrite`, `offline_access`, `User.Read`; work, school and personal accounts. Busy times from the calendar view with `$select` of start, end and `showAs` only.
- After connecting: calendar, working hours (start with the page's hours), services (name, minutes, optional price as text, up to 10), break between visits, how early (default 2 hours) and how far ahead (default 30 days), time zone.
- The "Book button" row of the page now offers "Your calendar" or "A link". One of them, not both.

## 2. Free times
- Pure function `freeSlots({ hours, busy, bookings, service, breakMinutes, now, timeZone })`: starts every 15 minutes from the beginning of a span, never outside the hours, never over busy time plus break. Times are stored in UTC, worked out in the **owner's** zone and shown in it. If the visitor's zone differs, one line says whose time it is.
- `GET https://<our site>/api/pages/<slug>/slots?service=&from=`: 5 open days, busy times kept for 60 seconds, 30 calls a minute per sender. It returns starts, never the reasons why something is taken.
- The calendar does not answer within 4 seconds: no times are invented. The page says `notNow` and shows Call and the contact form, if there are any.

## 3. Booking
- Steps as in the mockup: service (only if more than one), day, time, name and email, "Book". Same stamp, hidden field and limits as the form, plus 3 open bookings per email and page.
- `page_bookings`: `account_id`, `code_id`, `connection_id`, `service`, `starts_at`, `ends_at`, `during tstzrange`, `name`, `email`, `status` (`held`, `booked`, `cancelled`), `event_id`, `cancel_hash`, `lang`, `created_at`. **An exclusion constraint on calendar and `during`** for `held` and `booked`, so two people can never get the same time, whatever the code does.
- Order: hold in the database, ask for busy times once more, make the event, then `booked`. If the event fails: release and say so. "You are booked" appears **only** when the event exists. A `held` row older than 2 minutes is cleared by the ten-minute job, which first looks for the event by our own ID, so nothing is left behind.
- Emails: to the visitor (date, place, `.ics`, link to cancel or change) and to the owner. Not Google's own invitations: the owner is the sender people know, and we do not add guests.
- `/booking/<token>`: cancel (asks once) or choose another time; removes the event. Until the visit begins. `noindex`, only the hash of the token is stored.
- "Add to my calendar": the `.ics` file.
- The owner deletes or moves the event in the calendar: the calendar is right. The time is free again; we do not write to the visitor in this version, and the help text says so.
- Bookings are shown in Requests with a calendar icon. Deleted 24 months after the visit.

## 4. Plan ends, or the connection breaks
Booking disappears from the page, booked visits stay in the calendar, links to cancel keep working while the connection lives. `broken`: the page falls back to the contact form if the owner has it on; the owner gets one email.

## Tests
- Unit: slots over a clock change (Europe/Dublin and America/New_York), a break, a busy all-day event, past midnight, a service longer than the span.
- e2e with fake calendars: the whole way on a phone; two people book the same time at once, exactly one gets it; the event fails, nobody sees "booked"; cancel and rebook; the calendar is slow; the owner is in Dublin and the visitor in Warsaw; a page on the customer's own domain; no title of an existing event appears in any answer or log.
