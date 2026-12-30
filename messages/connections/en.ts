const messages = {
  "title": "Connections",
  "intro": "Requests and bookings go to the tools you already use.",
  "calendar": "Calendar",
  "crm": "CRM",
  "on": "On",
  "paused": "Paused",
  "broken": "Needs a look",
  "inPlans": "Connections are part of Business and Agency.",
  "seePrices": "See prices",
  "book": {
    "other": "Another booking page",
    "otherHint": "Paste a link: Calendly, Booksy and others",
    "label": "Book a time",
    "link": "Booking link",
    "where": "Set it on each page: open the page and turn on the Book button."
  },
  "hook": {
    "title": "Any other CRM",
    "hint": "Through Zapier or Make",
    "address": "Webhook address",
    "make1": "In Make, create a scenario and add \"Webhooks\", \"Custom webhook\".",
    "zapier1": "In Zapier, create a Zap that starts with \"Webhooks by Zapier\", \"Catch Hook\".",
    "step2": "Copy the address you get there and paste it above.",
    "step3": "Send a test request, then choose your CRM as the next step.",
    "cost": "Zapier asks for a paid plan for this. Make has a free one."
  },
  "test": {
    "button": "Send a test request",
    "ok": "It arrived.",
    "failed": "It did not arrive. Please check the address."
  },
  "secret": {
    "title": "Signing secret",
    "text": "For developers: it proves that a request comes from us.",
    "show": "Show"
  },
  "error": {
    "address": "Please paste a full address that starts with https://",
    "blocked": "We cannot use this address."
  },
  "last": "Last request: {time}",
  "save": "Save",
  "disconnect": {
    "button": "Disconnect",
    "title": "Disconnect {service}?",
    "text": "New requests will no longer go there. They still arrive here and by email."
  },
  "mail": {
    "subject": "{service} does not accept your requests",
    "text": "No request is lost: you find them all in your account. Please open Connections and check this one.",
    "button": "Open Connections"
  }
};
export default messages;
