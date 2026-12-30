/** English texts for /pricing. Placeholders like {price} are filled with format(). */
const en = {
  planDone: {
    "welcome": "Welcome to {plan}",
    "openAccount": "Open my account"
  },

  meta: {
    title: "Pricing: permanent QR codes from €29 once, no subscription | Lifetime QR Code",
    description:
      "One permanent dynamic QR code for €29, packs of 10 and 50, and plans for teams. Pay once, edit the link any time, and it keeps working even if you stop paying us. Prices include VAT.",
  },
  nav: { pricing: "Pricing", freeGenerator: "Free generator", myCodes: "My codes" },
  hero: {
    vat: "Prices include VAT.",
    title: "Pay once. It works forever.",
  },
  packs: {
    singleName: "One code",
    packName: "Pack of {count}",
    chooseCount: "How many codes",
    codeCount: {"one": "{count} code", "other": "{count} codes"},
    buySinglePrice: "Buy one code, {price}",
    buyPackPrice: "Buy {count} codes, {price}",
    title: "Permanent codes, one-time payment",
    once: "once",
    singleAudience: "For a single menu, sign or flyer",
    pack10Note: "{price} per code, save {saving}%",
    pack50Note: "{price} per code, save {saving}%",
    comingSoon: "Not available yet",
    included: [
      "A page for your code, no website needed",
      "Edit the link any time after printing",
      "Download PNG, SVG and PDF",
      "No monthly fee, ever",
      "Never expires. Only abuse, a refund or a payment dispute can stop it",
    ],
  },
  subs: {
    choose: "Choose {plan}",
    showMore: {"one": "Show {count} more", "other": "Show {count} more"},
    showLess: "Show less",
    title: "For teams and agencies",
    lead: "Stop any time. Your codes keep working and unused credits stay yours.",
    periodGroup: "Billing period",
    monthly: "Monthly",
    yearly: "Yearly, 2 months free",
    perMonth: "per month",
    perYear: "per year",
    orPerMonth: "or {price} per month",
    orPerYear: "or {price} per year",
    talkToUs: "Talk to us",
    creditsNote: "Credits are added when an invoice is paid. With yearly billing, the full year’s credits arrive at once. Unused credits never expire. A zero-value invoice adds no credits.",
    features: {
      "page_form": "Contact form on your pages, with a list of requests",
      "page_booking": "Book button for your booking page",
      "connections": "Requests sent to your CRM through Zapier or Make",
      "included": {
        "one": "{count} new permanent code every month, yours to keep",
        "other": "{count} new permanent codes every month, yours to keep"
      },
      "bulk": "Create codes in bulk from a spreadsheet",
      "api": "{count} API requests per day",
      "teamSeats": "Up to {count} people, including the owner",
      "clients": "Up to {count} client workspaces",
      "brandKits": "Up to {count} saved brand kits",
      "stats": "Advanced scan statistics",
      "fullExport": "Full scan data export",
      "clientReports": "Client-ready scan reports",
      "noBranding": "No Lifetime QR Code name on the pages your codes open",
      "customDomain": "Your own domain on your codes",
      "comingSoon": "{feature} — Coming soon",
      "coming2027": "{feature} — Coming in 2027"
    },
    business: {
      name: "Business",
      audience: "For one company with many codes",
    },
    agency: {
      name: "Agency",
      audience: "For studios managing client codes",
    },
    partner: {
      fromMonthly: "from {price} per month",

      name: "Partner",
      audience: "For print shops, sign makers and brands",
      features: ["API for volume", "Codes under your brand", "Service level agreement", "Contract and invoicing"],
    },
  },
  waitlist: {
    title: "Partner waitlist",
    lead: "Leave your work email if you are interested in a Partner contract. We will email you once about it. No other emails.",
    plan: "Plan",
    planLabels: {
      pack_10: "Pack of 10 codes",
      pack_50: "Pack of 50 codes",
      business: "Business",
      agency: "Agency",
      partner: "Partner",
    },
    email: "Work email",
    company: "Company",
    optional: "(optional)",
    privacy: "We keep your email only for this. See our {notice}.",
    privacyLink: "privacy notice",
    submit: "Join the waitlist",
    submitting: "Saving…",
    joinedTitle: "You are on the list",
    joinedText: "We will email {email} about {plan}. You can ask us to remove you at any time.",
    errors: {
      email: "Check the email address, like anna@yourcafe.com",
      plan: "Choose the plan you are interested in.",
      "company-too-long": "Use a shorter company name, up to 120 characters.",
      failed: "We could not save this right now. Please try again in a minute.",
    },
  },
  checkout: {
    renewsYearly: "Renews every year until you stop it. We email you before each renewal.",
    renewsMonthly: "Renews every month until you stop it. We email you before each renewal.",
    "subscribe": "Subscribe",
    "opening": "Opening secure checkout…",
    consent: "Start my plan now. If I change my mind within the first 14 days, I pay only for what I used: days or codes, whichever is more.",
    accept: "By paying, you accept the {terms} and the {refund}.",
    "terms": "Terms",
    "refund": "refund policy",
    "canceled": "Checkout was cancelled. You can start again when you are ready.",
    "errors": {
      "plan": "Choose a valid plan and billing period.",
      "consent": "Please accept the Terms and refund policy and request immediate start.",
      "checkout-failed": "We could not open secure checkout. Please try again in a minute."
    }
  },
  done: {
    "processingTitle": "Your subscription is still processing",
    "processingBody": "Refresh in a minute to check again. If you did not complete payment, return to pricing.",
    "checkAgain": "Check again",
    "back": "Back to pricing",
    "signInNote": "Sign in with the email you used at checkout.",
    "confirming": "Checking your subscription…"
  },
  subscription: {
    planName: "{plan} plan",
    shortDates: {"renews": "Renews {date}", "ends": "Ends {date}", "periodEnd": "Billing period ends {date}"},
    dateLines: { renews: "{period}, next renewal {date}", ends: "{period}, ends on {date}", periodEnd: "{period}, billing period ends {date}" },
    "title": "Subscription",
    "plan": "Plan",
    "period": "Billing period",
    "status": "Status",
    "periods": {
      "monthly": "Monthly",
      "yearly": "Yearly"
    },
    "renews": "Next renewal",
    "ends": "Ends on",
    "periodEnd": "Billing period end",
    "dateUnavailable": "Not available yet",
    "manage": "Manage subscription",
    "opening": "Opening billing portal…",
    "pastDue": "Your latest payment has not gone through. Update your payment card in the billing portal.",
    "statuses": {
      "active": "Active",
      "trialing": "Trial",
      "past_due": "Payment past due",
      "canceled": "Cancelled",
      "incomplete": "Pending payment",
      "incomplete_expired": "Checkout expired",
      "unpaid": "Unpaid",
      "paused": "Paused",
      "unknown": "Status unavailable"
    },
    "errors": {
      "sign-in": "Please sign in again to manage your subscription.",
      "failed": "We could not open the billing portal. Please try again."
    }
  },
  faq: {
    title: "Pricing questions",
    items: [
      { q: "Do codes from a pack expire if unused?", a: "No. Use them whenever you like. Each code you make keeps working for life." },
      { q: "Can I get a VAT invoice?", a: "Yes. Add your company name and VAT number at checkout and the receipt shows them." },
      {
        q: "What happens when I cancel a subscription?",
        a: "Every code keeps working and you can still change its content. Unused credits stay yours. Only subscription tools stop.",
      },
      { q: "How do Business and Agency subscriptions work?", a: "Choose monthly or yearly billing and subscribe above. Included permanent-code credits are added when you pay. Cancel or change your plan in your dashboard; your codes and unused credits stay yours." },
    ],
  },
};

export default en;
