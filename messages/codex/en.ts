/** English texts for the 10 rules (home page block and /codex). Rule order and status live in app/_lib/codex.ts. */
const en = {
  promiseTitle: "Your QR code will never stop working. Even if you stop paying us.",
  promiseText:
    "Other generators switch codes off when a subscription ends, after the menu or the box is already printed. We do not. A paid code stops only if it is used for fraud, or the payment is refunded or disputed.",
  rulesTitle: "10 rules we hold ourselves to",
  rulesLead:
    "There is no common standard for QR code companies, so we wrote our own. Each rule shows honestly whether it is already in place.",
  readAll: "Read the full rules",
  seePrices: "See prices: pay once, from €29",
  status: { live: "In place", partly: "Partly in place", "with-plans": "From day one of plans", building: "In progress" },
  /** The /codex page. */
  page: {
    metaTitle: "The 10 rules of honest QR codes | Lifetime QR Code",
    metaDescription:
      "Ten public rules we follow, with an honest status for each: codes that never switch off, no hidden trials, your data exportable, a person in support.",
    eyebrow: "Our code of conduct, version 1.0",
    title: "10 rules of honest QR codes",
    lead: "There is no common standard for QR code companies. So we wrote our own rules and put them in public. Each rule says honestly whether it is already in place, and what is still to come.",
    summary: "{live} of 10 rules are fully in place today.",
    updated: "Last updated {date}.",
    nowLabel: "In place now",
    nextLabel: "Still to come",
    whyTitle: "Why we publish this",
    whyText:
      "Many QR services switch codes off when a subscription ends, after the menu or the box is already printed. A rule you can check is worth more than a slogan. When all 10 rules are in place, we will publish them as an open standard that any company can sign.",
    checkTitle: "Hold us to it",
    checkText: "If you see us break a rule, write to us. A person reads every message.",
    support: "Contact support",
    export: "Export my data",
    navPricing: "Pricing",
    navGenerator: "Free generator",
    navMyCodes: "My codes",
    /** Rule 6: the written plan for the day we can no longer run the service. */
    continuity: {
      title: "If we ever close: our handover plan",
      lead: "We plan to run this service for decades. But a promise about printed codes has to cover the worst case too, so here is what we will do, in this order.",
      steps: [
        "We tell every customer by email and on this site at least 12 months before we stop. Every paid code keeps redirecting to its last link for all of that time.",
        "You can download every code and its link as CSV or JSON at any time, so you always have a full record.",
        "Short links run on their own domain, ltqr.net, and on Cloudflare's network, separate from this website and its database. Link codes keep redirecting even when this site is down; codes that open a hosted page (a contact card, Wi-Fi details, a text) still need this site.",
        "We hand the short link domain and the list of redirects to a company or organisation that commits in writing to keep every paid code working, and we name it in our notice.",
        "If no one takes it over, we leave every paid link code on a fixed, prepaid redirect to its last link for as long as the domain is paid, and turn every hosted page into a static page served the same way.",
      ],
      status: "Still to do: pay the short link domain 10 years ahead. We will update this page when it is done.",
    },
  },
  rules: {
    neverOff: {
      title: "A printed code never switches off",
      text: "Even if you stop paying. After a plan ends, the code keeps opening your last link.",
      now: "Written into our rules and tested on every change. Only fraud, a refund or a chargeback stops a paid code.",
      next: "",
    },
    noHiddenTrials: {
      title: "No hidden trials",
      text: "You see the price before you make a code. Nothing turns into a paid plan without your yes.",
      now: "Every price is shown before you make a code, and a permanent code is a one-time payment.",
      next: "",
    },
    renewalReminder: {
      title: "A reminder before every renewal",
      text: "An email before each charge, for companies too.",
      now: "Business and Agency are on sale now. A reminder email goes out a few days before every renewal charge, monthly and yearly.",
      next: "",
    },
    easyCancel: {
      title: "Cancel in two clicks",
      text: "No phone calls, no chain of retention offers.",
      now: "In My codes, \"Manage or cancel\" opens the billing page where you cancel in two clicks. No calls, no retention offers, and your codes keep working.",
      next: "",
    },
    yourCodes: {
      title: "Your codes belong to you",
      text: "Use your own domain, and export every code and link as CSV or JSON.",
      now: "Download every code, link and order as CSV or JSON from My codes, at any time, for free. With Business and Agency, your codes can also carry your own domain. It keeps working after the plan ends, as long as you keep the domain and its DNS record. The ltqr.net address of every code always works.",
      next: "",
    },
    outliveUs: {
      title: "Codes outlive the company",
      text: "Short link domains paid years ahead, and a written plan to hand over redirects if we ever close.",
      now: "Short links run on their own domain and network, separate from this website, and our written handover plan is published below.",
      next: "Prepay the short link domain for 10 years.",
    },
    phishing: {
      title: "Protection from phishing",
      text: "Links checked against lists of harmful sites, and a reply to every report within 24 hours.",
      now: "Every link a code opens is checked against Google's list of harmful sites when it is set and again every day. Dynamic codes open only https links, every hosted page has a report link, and a person checks every report within 24 hours.",
      next: "",
    },
    minimalData: {
      title: "Minimum data about scans",
      text: "We record only the time, country and device of a scan. No IP addresses, no cookies on people who scan.",
      now: "A scan sends us only its time, country and browser type. No IP addresses, no cookies on people who scan. You can turn scan counting off for any code.",
      next: "",
    },
    correctCodes: {
      title: "Technically correct codes",
      text: "Made to the ISO/IEC 18004 standard with strong error correction, and a contrast check before you download.",
      now: "Codes follow ISO/IEC 18004 with error correction level Q and a full quiet zone. The generator warns about weak contrast and checks that a styled code still reads. A free tool makes GS1 Digital Link codes for products.",
      next: "",
    },
    humanSupport: {
      title: "Support from a person",
      text: "A real person answers within 2 working days.",
      now: "Write to support and a person replies within 2 working days.",
      next: "",
    },
  },
};

export default en;
