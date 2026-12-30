/**
 * SEO landing pages: one per code type and one per use case.
 * Every page has a working generator on top, then honest how-to content.
 * Placeholders: {price} = price of one permanent code.
 * Rule: claim only facts we can prove. No "No. 1", no invented statistics.
 */

export interface LandingSection {
  heading: string;
  paragraphs: string[];
}

export interface LandingContent {
  /** Generator kind the page opens with. */
  kind: "website" | "wifi" | "contact" | "whatsapp" | "text" | "email" | "phone" | "sms" | "location" | "gs1" | "page";
  group: "type" | "use";
  /** Short name for links and breadcrumbs. */
  nav: string;
  /** <title>, under 60 characters before the brand suffix. */
  title: string;
  /** Meta description, 140 to 160 characters. */
  description: string;
  h1: string;
  intro: string;
  steps: string[];
  sections: LandingSection[];
  faq: { q: string; a: string }[];
}

const en = {
  breadcrumbHome: "Home",
  stepsHeading: "How to make it",
  faqHeading: "Questions",
  typesHeading: "All free QR code types",
  usesHeading: "QR codes for your business",
  directoryIntro: "Every type is free, with no sign-up and no watermark. Download PNG, SVG or a print-ready PDF.",
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Website / URL",
      title: "URL QR code generator, free, no sign-up",
      description:
        "Turn any link into a QR code for free. No sign-up, no watermark, no expiry. Download PNG, SVG or a print-ready PDF and test it before printing.",
      h1: "Free URL QR code generator",
      intro: "Paste a link, get a QR code that opens it. Free, no account, and it never expires.",
      steps: [
        "Paste the full web address, starting with https://",
        "Scan the preview with your phone camera to check it opens the right page.",
        "Download PNG for screens, SVG for designers, or PDF to print.",
      ],
      sections: [
        {
          heading: "Static or permanent: pick before you print",
          paragraphs: [
            "A free URL code stores the link inside the picture. It works without us, forever, but it can never point anywhere else. If the page moves, the code is dead.",
            "A permanent code stores a short link of ours instead. You can change where it goes at any time, see how often it is scanned, and we promise in our terms that it keeps working even if you stop paying.",
          ],
        },
        {
          heading: "Shorter links make better codes",
          paragraphs: [
            "Every character adds squares. A long link with tracking parameters makes a dense code that is harder to scan from a distance. Remove what you do not need before you print, or use a permanent code: its short link keeps the picture simple whatever the destination.",
          ],
        },
      ],
      faq: [
        {
          q: "Does a free URL QR code expire?",
          a: "No. The link is written into the picture itself, so there is nothing on our side that could expire or be switched off.",
        },
        {
          q: "Can I change the link after printing?",
          a: "Not with a free code. Choose a permanent code if the address might change: you can edit it at any time.",
        },
        {
          q: "Do you track people who scan my free code?",
          a: "No. A free code opens your link directly, without passing through our servers.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "Wi-Fi",
      title: "Wi-Fi QR code generator: guests join in one scan",
      description:
        "Make a free Wi-Fi QR code so guests join your network without typing the password. Works on iPhone and Android. No sign-up, print-ready PDF.",
      h1: "Free Wi-Fi QR code generator",
      intro: "Guests point their camera, tap Join, and they are online. No typing long passwords.",
      steps: [
        "Type the network name exactly as it appears on your phone, capitals included.",
        "Pick the security type (most routers use WPA2 or WPA3) and type the password.",
        "Scan the preview to join, then print it for the counter, the room or the fridge door.",
      ],
      sections: [
        {
          heading: "Works on iPhone and Android",
          paragraphs: [
            "The code uses the Wi-Fi format that both iPhone (iOS 11 and later) and Android cameras read natively. No app is needed.",
            "Your password is stored only in the picture. We never see it: the code is made in your browser.",
          ],
        },
        {
          heading: "Changed your password?",
          paragraphs: [
            "A Wi-Fi code holds the password itself, so after a password change you print a new one. Keep the guest network separate from the one your tills and cameras use.",
          ],
        },
      ],
      faq: [
        {
          q: "Is it safe to put my Wi-Fi password in a QR code?",
          a: "Anyone who scans it can join, exactly like anyone who reads a password on a card. Use a guest network for codes on public display.",
        },
        {
          q: "Why does my phone not offer to join?",
          a: "Check the network name and security type. Names are case-sensitive, and a WPA password must be at least 8 characters.",
        },
        {
          q: "Does it work for hidden networks?",
          a: "Yes. Tick Hidden network so phones know to look for it.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Contact card (vCard)",
      title: "vCard QR code generator for business cards, free",
      description:
        "Create a free vCard code with your contact details. A compatible phone offers to save them. No sign-up; PDF for print.",
      h1: "Free vCard QR code generator",
      intro: "A compatible phone offers to save your contact details after scanning, without retyping.",
      steps: [
        "Fill in the details you want people to save. Leave the rest empty.",
        "Scan the preview: your phone should offer to create a new contact.",
        "Download the business card PDF or SVG for your printer or designer.",
      ],
      sections: [
        {
          heading: "Fewer fields, easier scan",
          paragraphs: [
            "A vCard code grows with every field. Name, mobile, email and website fit comfortably on a business card at 2 to 3 cm. Add the company only if it helps people find you.",
          ],
        },
        {
          heading: "Your details stay yours",
          paragraphs: [
            "The card is built in your browser and stored in the picture. Nothing is uploaded to us, and the code keeps working even if this site disappears.",
          ],
        },
      ],
      faq: [
        {
          q: "Which phones can read a vCard QR code?",
          a: "The built-in camera on iPhone and on most Android phones opens it as a new contact.",
        },
        {
          q: "Can I update my number later?",
          a: "Not in a static vCard: print a new code. If you change jobs often, point a permanent code at an online profile page instead.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "WhatsApp QR code generator: open a chat in one scan",
      description:
        "Free WhatsApp QR code that opens a chat with your number and a ready message. For shops, restaurants and services. No sign-up, no watermark.",
      h1: "Free WhatsApp QR code generator",
      intro: "Customers scan and land in a WhatsApp chat with you, with a message already typed.",
      steps: [
        "Enter your WhatsApp number with the country code, like +353 87 123 4567.",
        "Add a ready message, for example: Hi! I'd like to book a table.",
        "Scan to test, then print it on the door, the receipt or the delivery bag.",
      ],
      sections: [
        {
          heading: "Start with a pre-filled message",
          paragraphs: [
            "People rarely know what to write first. A short ready message such as a booking request or a product question gets the conversation going. They can still edit it before sending.",
          ],
        },
        {
          heading: "Works with WhatsApp Business",
          paragraphs: [
            "The code uses WhatsApp's wa.me link for personal and Business accounts. Test it on a phone with WhatsApp.",
          ],
        },
      ],
      faq: [
        {
          q: "Why does it say the number is not on WhatsApp?",
          a: "Use the full international number without the leading zero of your local format, for example +353 87 rather than 087.",
        },
        {
          q: "Can I change the number later?",
          a: "A free code cannot change. If the number might change, use a permanent code that points to the wa.me link and edit it when needed.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Plain text",
      title: "Text QR code generator: works offline, free",
      description:
        "Put plain text in a free QR code: instructions, a door code, a serial number. Shown on the phone without internet. No sign-up, PNG, SVG and PDF.",
      h1: "Free text QR code generator",
      intro: "Short instructions, a code or a note that shows on the phone without needing internet.",
      steps: [
        "Type or paste the text. Short is better: under 300 characters scans easily.",
        "Scan the preview to see exactly what people will read.",
        "Download and print it where the information is needed.",
      ],
      sections: [
        {
          heading: "When plain text is the right choice",
          paragraphs: [
            "Use text for places without signal (basements, ships, remote sites), for serial numbers and asset labels, or for instructions that should never depend on a website staying online.",
          ],
        },
        {
          heading: "Any language, any alphabet",
          paragraphs: [
            "Text is stored as UTF-8, so accents, Cyrillic, Greek and Asian scripts come out exactly as typed on modern phones.",
          ],
        },
      ],
      faq: [
        {
          q: "How much text fits in a QR code?",
          a: "Up to about 2,300 bytes at default M error correction (fewer with a logo; a character can take several bytes). Test your actual code. For long content, link to a page instead.",
        },
        {
          q: "Does the phone need internet?",
          a: "No. The text is inside the picture and shows straight away.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "Email",
      title: "Email QR code generator with subject and message",
      description:
        "Free email QR code that opens a new email with your address, subject and message filled in. For feedback, bookings and support. No sign-up needed.",
      h1: "Free email QR code generator",
      intro: "One scan opens a new email to you, with the subject and message already filled in.",
      steps: [
        "Enter the address that should receive the emails.",
        "Add a subject so you can sort them, for example Feedback table 12.",
        "Scan to test it opens your mail app, then download and print.",
      ],
      sections: [
        {
          heading: "Use the subject to know where it came from",
          paragraphs: [
            "Make one code per place with a different subject: Feedback shop window, Feedback receipt. Your inbox then tells you which spot works best, without any tracking.",
          ],
        },
      ],
      faq: [
        {
          q: "Which mail app opens?",
          a: "The default mail app on the phone: Mail on iPhone, usually Gmail on Android.",
        },
        {
          q: "Is the email sent automatically?",
          a: "No. The person sees the filled-in email and decides whether to send it.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Phone call",
      title: "Phone number QR code generator: call in one scan",
      description:
        "Free QR code that opens the dialler with your phone number ready to call. For signs, vans, flyers and shop doors. No sign-up, no watermark, PDF.",
      h1: "Free phone number QR code generator",
      intro: "Scan and the phone is ready to call you. No typing, no wrong digits.",
      steps: [
        "Enter the number with the country code, so it works for visitors too.",
        "Scan the preview: the dialler should open with your number.",
        "Print it on the van, the sign or the flyer.",
      ],
      sections: [
        {
          heading: "Good for places where people are in a hurry",
          paragraphs: [
            "A phone code prefills the number you entered. The person still decides when to call; test the number before printing.",
          ],
        },
      ],
      faq: [
        {
          q: "Does it call straight away?",
          a: "On a compatible phone, the dialler opens with the number; the person chooses whether to call.",
        },
        {
          q: "Can I use a landline number?",
          a: "Yes. Any number you can dial works, mobile or landline.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "SMS QR code generator: text message in one scan",
      description:
        "Free SMS QR code that opens a text message with your number and words filled in. For sign-ups, votes, keywords and support. No sign-up needed.",
      h1: "Free SMS QR code generator",
      intro: "Scan and a text message to you is ready to send, with the words already typed.",
      steps: [
        "Enter the phone number or short code that receives the messages.",
        "Add the message, for example a keyword like JOIN.",
        "Scan to test it on your phone, then print.",
      ],
      sections: [
        {
          heading: "Keywords without typos",
          paragraphs: [
            "A code can prefill the exact keyword so the person does not have to type it.",
          ],
        },
      ],
      faq: [
        {
          q: "Is the message sent automatically?",
          a: "No. The messages app opens with everything filled in, and the person presses Send.",
        },
        {
          q: "Does it cost the person anything?",
          a: "Their normal text message rate applies, the same as typing it.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Location",
      title: "Location QR code generator: open a map pin",
      description:
        "Free location QR code that opens an exact map pin from coordinates. For entrances, parking, events and deliveries. Works on iPhone and Android.",
      h1: "Free location QR code generator",
      intro: "Send people to the exact spot: the right entrance, the car park, the meeting point.",
      steps: [
        "In Google Maps, press and hold the exact spot and copy the two numbers shown.",
        "Paste them into the first field. We split them for you.",
        "Scan the preview to check the pin, then print.",
      ],
      sections: [
        {
          heading: "Why a map link and not geo:",
          paragraphs: [
            "The generator uses a Google Maps web link with your coordinates, which can open in the app or a browser on compatible devices.",
          ],
        },
        {
          heading: "Choose a point on the map",
          paragraphs: [
            "Coordinates let you choose a door, loading bay or gate. Accuracy depends on the coordinates you enter and the map; test the pin before printing.",
          ],
        },
      ],
      faq: [
        {
          q: "Which map app opens?",
          a: "Google Maps if it is installed, otherwise the browser shows the map.",
        },
        {
          q: "Can I move the pin later?",
          a: "Not with a free code. For events that change venue each year, use a permanent code and update the link.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "Dynamic QR code",
      title: "Dynamic QR code: edit after printing, pay once",
      description:
        "A dynamic QR code you can edit after printing, with scan stats. One payment of {price}, no subscription, and it keeps working even if you stop paying us.",
      h1: "Dynamic QR codes that never stop working",
      intro: "Change where the code goes after printing and see scans. Pay once. Try the free static version first, right here.",
      steps: [
        "Make and test a free code below to see how it looks.",
        "When you are ready to print, make it permanent for {price}, one time.",
        "Change the destination from your dashboard whenever you need to.",
      ],
      sections: [
        {
          heading: "What happens when payments stop?",
          paragraphs: [
            "Before printing a subscription-based code, check what happens if payments stop. If the redirect is disabled, you may need to renew or reprint.",
            "Our permanent codes are a one-time payment. Archiving a code or ending a plan never stops it. We write this into our terms, and the rule is enforced by automated tests in our code. Only abuse, a full refund or a payment dispute stops a paid code.",
          ],
        },
        {
          heading: "What you get",
          paragraphs: [
            "A short link of ours in the picture, so the code stays simple and easy to scan. Edit the destination at any time. See scan counts. Packs of 10 and 50 for agencies and product lines.",
          ],
        },
      ],
      faq: [
        {
          q: "What happens if I stop using the service?",
          a: "Your code keeps redirecting to the last link you set. That is the whole point.",
        },
        {
          q: "Is there a monthly fee?",
          a: "No. One payment per code. Optional team plans add tools, and codes keep working if a plan ends.",
        },
        {
          q: "Can I turn an existing free code into a dynamic one?",
          a: "No. A free code holds the link itself. A permanent code is a new picture you print once.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Restaurant menus",
      title: "QR code for restaurant menus: update without reprinting",
      description:
        "Make a QR code for your restaurant menu. Free static version, or a permanent one you can point to a new menu any time without reprinting table cards.",
      h1: "QR code for your restaurant menu",
      intro: "Put your menu link on every table. Make it permanent and you never reprint when the menu changes.",
      steps: [
        "Paste the link to your menu page or PDF.",
        "Choose A5 table card in Print size and download the PDF.",
        "Test it from the seat: dim light, phone at arm's length.",
      ],
      sections: [
        {
          heading: "Menus change. Table cards should not.",
          paragraphs: [
            "If the menu address changes, a static code still opens the old address. With a permanent code you can update the destination without replacing the table card.",
          ],
        },
        {
          heading: "Print tips for tables",
          paragraphs: [
            "Keep the code at least 3 cm wide, dark on a light background, with a clear margin around it. Laminated cards reflect light: test them under your own lighting before printing a batch.",
          ],
        },
      ],
      faq: [
        {
          q: "Can I link to a PDF menu?",
          a: "Yes. Upload the PDF to your website or a file host and use its link. With a permanent code you can swap the PDF link when the menu changes.",
        },
        {
          q: "How big should the code be on a table?",
          a: "3 to 5 cm works for scanning from a seat. Our A5 table card puts it at 8 cm.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Business cards",
      title: "QR code for business cards: save contact in one scan",
      description:
        "Add a QR code to your business card so people save your details in one scan. Free vCard code, print-ready business card PDF, no sign-up.",
      h1: "QR code for your business card",
      intro: "A compatible phone offers to save your contact details after scanning, without retyping.",
      steps: [
        "Fill in the details you want saved.",
        "Choose Business card in Print size and download the PDF or SVG.",
        "Send the SVG to your printer or designer: it stays sharp at any size.",
      ],
      sections: [
        {
          heading: "Contact card or link?",
          paragraphs: [
            "A contact code saves your details directly and works offline. A link code to an online profile can show more, and with a permanent code you can update it after the cards are printed.",
          ],
        },
        {
          heading: "Size on the card",
          paragraphs: [
            "Our business card layout uses a 3.5 cm code. Readability depends on data, print and lighting; test a sample at its intended size.",
          ],
        },
      ],
      faq: [
        {
          q: "Will it work on iPhone?",
          a: "Yes. The iPhone camera reads contact codes and offers to add the contact.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Google reviews",
      title: "QR code for Google reviews: open the review form",
      description:
        "Make a QR code that opens your Google review form in one scan. Put it on receipts, tables and the counter. Free, no sign-up, print-ready PDF.",
      h1: "QR code for Google reviews",
      intro: "Happy customers scan and land straight on your review form. No searching for your business.",
      steps: [
        "In Google Business Profile, open Ask for reviews and copy the review link.",
        "Paste it here and scan the preview to check the review form opens.",
        "Print it on receipts, table cards or the counter.",
      ],
      sections: [
        {
          heading: "Ask at the right moment",
          paragraphs: [
            "The best moment is right after a good experience: at the till, on the receipt, on the table with the bill. A code there removes every step between I should leave a review and the review form.",
          ],
        },
        {
          heading: "Play fair",
          paragraphs: [
            "Google does not allow offering rewards for reviews or asking only happy customers. Ask everyone, and let the code make it easy.",
          ],
        },
      ],
      faq: [
        {
          q: "Where do I find my review link?",
          a: "In your Google Business Profile: choose Ask for reviews, or Get more reviews, and copy the link shown.",
        },
        {
          q: "Will the link change?",
          a: "Google review links are usually stable. If you might move or rename the business, a permanent code lets you update it without reprinting.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Packaging and labels",
      title: "QR code for packaging and labels that last for years",
      description:
        "QR codes for packaging: edit the link after printing, one payment. Codes stop only for abuse, a full refund or a payment dispute. Packs of 10 and 50.",
      h1: "QR codes for packaging and labels",
      intro: "A box can sit on a shelf for years. The code on it has to work for just as long.",
      steps: [
        "Decide where the code should lead: instructions, recipes, warranty, reorder.",
        "Make a permanent code so you can change that page later.",
        "Download SVG or PDF for your packaging designer.",
      ],
      sections: [
        {
          heading: "Why packaging needs permanent codes",
          paragraphs: [
            "If a website address changes, a static code still opens the old address. With a permanent code you can update the destination without replacing the label.",
            "A paid code keeps working even if you stop paying us. Only abuse, a full refund or a payment dispute can stop it, as our terms explain.",
          ],
        },
        {
          heading: "Print quality",
          paragraphs: [
            "Use SVG or the vector PDF: printers get exact squares at any size. Keep at least 1.5 cm on small labels and a quiet margin of 4 squares around the code.",
          ],
        },
      ],
      faq: [
        {
          q: "We have many products. Is there a volume price?",
          a: "Yes. Packs of 10 and 50 permanent codes, with bulk creation and CSV import.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "GS1 Digital Link generator, free, no sign-up",
      description:
        "Make a QR code with a GS1 Digital Link for your product, free. Enter the GTIN and your website, check the digits, and download SVG, PNG or PDF for packaging.",
      h1: "Free GS1 Digital Link QR code generator",
      intro: "Put your product number in a QR code that phones open as a web page and prepared checkouts read as a barcode.",
      steps: [
        "Type the number under your product's barcode (the GTIN) and your website.",
        "Open the link to check that your website shows the right page.",
        "Download SVG or PDF for your packaging designer, and test a printed sample.",
      ],
      sections: [
        {
          heading: "One code for shoppers and checkouts",
          paragraphs: [
            "A GS1 Digital Link is a normal web address with the product number written in it in a standard way. A phone opens the page. A checkout prepared for it reads the number.",
            "GS1 and its partners want shops around the world to read these codes by the end of 2027. Many checkouts cannot do it yet, so keep the usual barcode on the pack, and ask the shops you sell in before you remove it.",
          ],
        },
        {
          heading: "Your domain, your link",
          paragraphs: [
            "The link uses your own website, so the code does not depend on us. Your site decides what the page shows, and you can change that page after printing. The address itself cannot change, so keep the domain.",
          ],
        },
      ],
      faq: [
        {
          q: "Where do I get a GTIN?",
          a: "From the GS1 organisation in your country. If your product already has a barcode, the GTIN is the number under it. We do not issue or sell numbers.",
        },
        {
          q: "What if I do not have a website?",
          a: "You need a domain that opens the link. GS1 runs one too, id.gs1.org. Ask your local GS1 organisation whether your product can be opened there before you print.",
        },
        {
          q: "Is a permanent code from you a GS1 Digital Link?",
          a: "Not today. A permanent code holds our short link, without the product number. Shoppers can scan it, but a checkout cannot read the product from it.",
        },
        {
          q: "How do you check the link?",
          a: "We check the last digit of the number and build the link by the GS1 standard. Our tests run the links through the open-source validator published by GS1. We are not affiliated with GS1.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Events and posters",
      title: "QR code for events, posters and flyers",
      description:
        "QR codes for event posters, flyers and tickets. Link to tickets, the programme or the venue map. Free, or permanent so next year's poster stays valid.",
      h1: "QR codes for events and posters",
      intro: "Link the poster to tickets, the programme or the venue map, and keep it pointing to the right page.",
      steps: [
        "Paste the link to the tickets or the event page.",
        "Pick A4 poster in Print size and download the PDF.",
        "Test it from two metres away, the way people will see the poster.",
      ],
      sections: [
        {
          heading: "Size for distance",
          paragraphs: [
            "A rule of thumb: the code should be about a tenth of the scanning distance. 10 cm for 1 metre, 20 cm for 2 metres. Our A4 poster layout uses 12 cm.",
          ],
        },
        {
          heading: "Recurring events",
          paragraphs: [
            "Point a permanent code at this year's page now, and next year's page later. Banners, roll-ups and stickers keep working.",
          ],
        },
      ],
      faq: [
        {
          q: "Can I link to a ticket shop?",
          a: "Yes. Any https link works: Eventbrite, Ticketmaster, your own site.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Real estate signs",
      title: "QR code for real estate signs and listings",
      description:
        "Put a QR code on For Sale and To Let signs that opens the listing. Change it to the next property when this one sells. One payment, no subscription.",
      h1: "QR codes for real estate signs",
      intro: "Passers-by scan the sign and see the listing, photos and price on the spot.",
      steps: [
        "Paste the link to the listing.",
        "Make it permanent so the sign can be reused for the next property.",
        "Download the PDF or SVG for the sign maker.",
      ],
      sections: [
        {
          heading: "One sign, many properties",
          paragraphs: [
            "Signs cost money and get reused. With a permanent code you point each sign at its current listing, and see how many people scanned it to show the seller.",
          ],
        },
      ],
      faq: [
        {
          q: "How big should the code be on a sign?",
          a: "At least 15 cm for scanning from the pavement. Use SVG so the sign maker can scale it without blur.",
        },
      ],
    },
    "qr-code-landing-page": {
      "kind": "page",
      "group": "use",
      "nav": "Page for a QR code",
      "title": "QR code landing page without a website",
      "description": "Make a QR code that opens your own page: picture, name, call and map buttons, opening hours. No website needed. {price} once, and you can edit it any time.",
      "h1": "A QR code with its own page",
      "intro": "No website? Scan the code and people see who you are, whether you are open and how to reach you.",
      "steps": [
        "Choose a picture and a colour, or upload your own photo.",
        "Add your name, a short text, contact buttons and opening hours.",
        "Download the code, print it, and change the page whenever you like."
      ],
      "sections": [
        {
          "heading": "Made for the phone in someone’s hand",
          "paragraphs": [
            "The page shows at once whether you are open today. One tap calls you or opens the map. It has no ads, no cookies and nothing to install."
          ]
        },
        {
          "heading": "One payment, and the page stays",
          "paragraphs": [
            "The page comes with every permanent code for {price}. There is no monthly fee for it. Edit it as often as you like. The printed code stays the same."
          ]
        }
      ],
      "faq": [
        {
          "q": "Do I need a website?",
          "a": "No. We host the page. If you get a website later, you can switch the same code to it."
        },
        {
          "q": "Can people send me a message from the page?",
          "a": "Call and email buttons are part of every page. A contact form comes with the Business and Agency plans."
        }
      ]
    },
    "qr-code-contact-form": {
      "kind": "page",
      "group": "use",
      "nav": "Contact form",
      "title": "QR code that opens a contact form",
      "description": "Put a QR code on your van, sign or flyer and receive requests by email. Name, contact and message in one short form. Part of the Business and Agency plans.",
      "h1": "A contact form behind your QR code",
      "intro": "People scan, write what they need, and you get it by email while they still remember you.",
      "steps": [
        "Make a permanent code and choose A page we make for you.",
        "With Business or Agency, turn on the contact form and choose what to ask.",
        "Print the code and answer requests from your email or your account."
      ],
      "sections": [
        {
          "heading": "Short on purpose",
          "paragraphs": [
            "Name, phone or email, a message and, if you want, a preferred date. Every request is also kept in your account, so none gets lost in a full mailbox."
          ]
        },
        {
          "heading": "Into your CRM, if you use one",
          "paragraphs": [
            "Zapier or Make can pass each request on to the CRM you already use. You connect it yourself in your account."
          ]
        }
      ],
      "faq": [
        {
          "q": "What happens if I end the plan?",
          "a": "The code still opens your page. Only the form is hidden. Requests you already have stay in your account."
        },
        {
          "q": "Who can see the requests?",
          "a": "You and the people in your team who may edit. They belong to you, we only pass them on and store them. We delete them after 24 months at the latest."
        }
      ]
    },
    "qr-code-for-appointments": {
      "kind": "page",
      "group": "use",
      "nav": "Appointments",
      "title": "QR code for appointments and bookings",
      "description": "A QR code for your door, card or mirror that leads to your booking page: Calendly, Booksy, Fresha and others. Change the link later without printing again.",
      "h1": "QR codes for appointments",
      "intro": "Your customers scan and book a time, also when you are closed or have your hands full.",
      "steps": [
        "Copy the link of your booking page.",
        "Make a permanent code that opens it, or a page with a Book button in Business or Agency.",
        "Print it for the door, the counter and your cards, and test it with your phone."
      ],
      "sections": [
        {
          "heading": "Change your booking service, keep the sign",
          "paragraphs": [
            "A permanent code can point to a new address at any time. Move from one booking service to another, and every printed code follows."
          ]
        },
        {
          "heading": "Where it works well",
          "paragraphs": [
            "On the door for people who come when you are closed, on the mirror or counter for the next visit, and on the card you hand out."
          ]
        }
      ],
      "faq": [
        {
          "q": "Which booking services work?",
          "a": "Any that gives you a public https link, for example Calendly, Booksy, Fresha or a Google booking page."
        },
        {
          "q": "I have no booking service. What can I do?",
          "a": "Use a page with a call button, or the contact form with a preferred date in Business and Agency. You then confirm the time yourself."
        }
      ]
    },
  } satisfies Record<string, LandingContent>,
};

export default en;
