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
  },
  "direct": {
    "connect": "Connect {service}",
    "continue": "Continue with {service}",
    "notNow": "Not now",
    "willAsk": "{service} will ask you to sign in and allow this.",
    "ask1": "Every request becomes a contact or a lead",
    "ask1Hint": "With the message as a note",
    "ask2": "We never delete or overwrite anything",
    "ask2Hint": "We look for an existing contact by email first",
    "ask3": "You can disconnect any time",
    "ask3Hint": "Contacts already made stay in {service}",
    "connected": "Connected",
    "auto": "Every new request goes to {service} by itself.",
    "toName": "Contact name",
    "toNote": "Note",
    "pageName": "Page name",
    "toSource": "Source",
    "testMade": "We added a test contact named \"{name}\". You can delete it in {service}.",
    "handedOver": "Handed over"
  },
  "reason": {
    "denied": "Access was not allowed. Nothing has changed.",
    "expired": "This took too long. Please connect again.",
    "signInAgain": "{service} no longer accepts our access. Please connect again.",
    "noAnswer": "{service} did not answer. We will try again.",
    "rejected": "{service} did not accept this request. Please check the required fields there."
  },
  "salesforce": {
    "id": "Salesforce organization ID",
    "step1": "In Salesforce, open Setup, Company Information, and copy the Organization ID.",
    "step2": "Turn on Web-to-Lead and leave its reCAPTCHA check off.",
    "note": "Salesforce takes up to 500 leads a day this way and does not confirm each one.",
    "testSent": "We sent a test lead named \"{name}\". Salesforce does not confirm it, so look for it among your leads.",
    "repeats": "Salesforce makes a new lead for each request. Its own duplicate rules decide what happens to repeats."
  }
};
export default messages;
