# Home mockup — print once, keep the connection

**Idea.** Treat a QR code as a physical object worth keeping: the familiar tortoise creates it, a coral-backed offer shows why it is worth €29 once, and a table card proves how a permanent code can change its destination without changing the print. The lifetime promise is a separate, continuous teal circuit from print to phone; the payment-plan branch can end without breaking it.

Open `index.html` directly in a modern browser. The example QR symbols are genuine, generated with `modules/qr-render` (four-module quiet zones; Q for the illustrative printed examples); they encode reserved example.com URLs, not issued permanent links. The website generator and PNG download work locally through an inline bundle of the existing QR-render encoder; the study does not issue paid codes or store scan data. Only the Google Fonts stylesheets/assets are fetched on load; navigation links open the existing website when deliberately activated.

## Motion and order

| Section | Motion and purpose |
| --- | --- |
| Free generator | On a valid first address or download, the tortoise blinks once in acknowledgement. Its shell is never covered. |
| Permanent offer | None; price and one action deserve immediate, uninterrupted attention. |
| Menu demonstration | Native radio controls swap the phone menu; a short movement makes the change perceptible while the printed code remains fixed. Works without JS (minus motion). |
| Comparison | None; keep scanning the table effortless. |
| Lifetime promise | Toggle the sample plan state; a single pulse runs along the still-connected route. The static default shows an ended plan and a working code. |
| Print uses | On hover, keyboard focus or tapping the art: steam rises, a box flap lifts, flags move and a client card separates. These identify each printed setting without continuous motion. |
| Questions/footer | Native disclosure; no decorative animation. |

I kept the requested order: free utility first, offer second, tangible proof third, comparison, then the enduring promise and other use cases. I would build the generator/offer layout first, then the menu demonstration, then the promise and reusable illustration system. Motion uses only transform/opacity, runs for under two seconds per interaction and is disabled by reduced-motion preferences.

## Verification and limitations

Static checks: all five distinct embedded QR matrices decoded to the intended example URLs with the existing jsQR dependency; SVG references and IDs checked, and main text/background token pairs exceed WCAG AA (minimum tested 5.48:1). Layout is authored for 360/393/1280 px with native keyboard controls and no fixed-width content outside the container. Visual and interaction checks in a browser could not be completed: local Chromium's executable was missing and the available cloud browser blocked local-file URLs. Therefore responsive rendering, keyboard traversal and full WCAG compliance need visual confirmation. This standalone design study intentionally includes only the website generator, not the live site's other code kinds, style tools, payment, account or cookie settings.
