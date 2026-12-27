/**
 * Free generator: kind picker, forms, downloads. English is the source of truth;
 * other languages copy this shape.
 */
const en = {
  defaultHeading: "Free QR code generator. Codes that never stop working.",

  kindLegend: "What should it open?",
  kinds: {
    website: "Website",
    wifi: "Wi-Fi",
    contact: "Contact card",
    whatsapp: "WhatsApp",
    text: "Text",
    email: "Email",
    phone: "Phone call",
    sms: "SMS",
    location: "Location",
  },
  paidTextHint: "Shown on the phone after scanning. An internet connection is required.",
  fields: {
    link: { label: "Link", placeholder: "https://yourcafe.com/menu" },
    ssid: { label: "Network name (SSID)", placeholder: "Cafe Guest" },
    security: {
      label: "Security",
      wpa: "WPA / WPA2 / WPA3 (most networks)",
      wep: "WEP (old routers)",
      none: "No password",
    },
    wifiPassword: { label: "Password" },
    hidden: { label: "Hidden network" },
    firstName: { label: "First name" },
    lastName: { label: "Last name" },
    contactPhone: { label: "Phone", placeholder: "+353 87 123 4567" },
    contactEmail: { label: "Email" },
    company: { label: "Company" },
    contactWebsite: { label: "Website" },
    whatsappPhone: { label: "WhatsApp number", hint: "With country code", placeholder: "+353 87 123 4567" },
    whatsappMessage: {
      label: "Message (optional)",
      hint: "Pre-filled when the chat opens",
      placeholder: "Hi! I'd like to book a table.",
    },
    text: {
      label: "Text",
      hint: "Shown on the phone as is. Works without internet. Keep it short for a smaller code.",
      placeholder: "Door code 4512. Ring twice.",
    },
    emailTo: { label: "Send to", placeholder: "hello@yourcafe.com" },
    emailSubject: { label: "Subject (optional)", placeholder: "Booking request" },
    emailBody: { label: "Message (optional)", placeholder: "Hi, I'd like to book a table for two." },
    phone: {
      label: "Phone number",
      hint: "With country code, so it works for visitors too",
      placeholder: "+353 87 123 4567",
    },
    smsPhone: { label: "Phone number", placeholder: "+353 87 123 4567" },
    smsMessage: {
      label: "Message (optional)",
      hint: "Pre-filled. The person still presses Send.",
      placeholder: "JOIN",
    },
    latitude: {
      label: "Latitude, or paste both",
      hint: "In Google Maps, press and hold the place, then copy the numbers, like 53.3498, -6.2603",
      placeholder: "53.3498, -6.2603",
    },
    longitude: { label: "Longitude", placeholder: "-6.2603" },
  },
  issues: {
    url: {
      "too-long": "This link is too long for a QR code. Use a shorter address.",
      "control-characters": "The link has hidden characters. Paste it again or type it.",
      "not-http": "Use a web address that starts with https://",
      "not-https": "Use a secure address that starts with https://",
      credentials: "Remove the name and @ before the address. Links like this are used to fake trusted sites.",
      "incomplete-host": "Add the full address, like https://yourcafe.com",
      invalid: "This does not look like a web address. Try https://yourcafe.com",
    },
    "password-too-short": "WPA passwords are at least 8 characters.",
    "email-invalid": "Check the email address, like anna@yourcafe.com",
    "phone-invalid": "Use the full number with country code, like +353 87 123 4567",
    "latitude-invalid": "Latitude is a number from -90 to 90, like 53.3498",
    "longitude-invalid": "Longitude is a number from -180 to 180, like -6.2603",
    tooLong: "Too much text for one QR code. Shorten it.",
    tooLongLogo: "Too much text for a code with a logo. Shorten it or choose a style without a logo.",
  },
  preview: {
    ready: "Scan with your phone camera to test it",
    example: "Example code. Fill in the form to make yours.",
    yourCode: "Your QR code",
    exampleCode: "Example QR code",
  },
  download: {
    png: "Download PNG",
    svg: "SVG",
    pdf: "PDF",
    print: "Print",
    printTitle: "QR code",
    layoutLabel: "Print size",
    layouts: {
      a4: "A4 poster, 12 cm code",
      a5: "A5 table card, 8 cm code",
      card: "Business card, 3.5 cm code",
      stickers: "A4 sticker sheet, 12 codes of 5 cm",
    },
    formatsNote: "PDF and print are vector, sharp at any size.",
    pdfPlainNote: "PDF keeps your colours only. For shapes, logo and frame use SVG or Print.",
  },
  upsell: {
    title: "Printing it? Make it permanent",
    text: "Change the link later and see scans. {price} once.",
  },
};

export default en;
