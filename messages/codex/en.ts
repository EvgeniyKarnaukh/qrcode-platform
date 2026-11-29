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
  status: { live: "In place", "with-plans": "From day one of plans", building: "In progress" },
  rules: {
    neverOff: {
      title: "A printed code never switches off",
      text: "Even if you stop paying. After a plan ends, the code keeps opening your last link.",
    },
    noHiddenTrials: {
      title: "No hidden trials",
      text: "You see the price before you make a code. Nothing turns into a paid plan without your yes.",
    },
    renewalReminder: { title: "A reminder before every renewal", text: "An email before each charge, for companies too." },
    easyCancel: { title: "Cancel in two clicks", text: "No phone calls, no chain of retention offers." },
    yourCodes: {
      title: "Your codes belong to you",
      text: "Use your own domain, and export every code and link as CSV or JSON.",
    },
    outliveUs: {
      title: "Codes outlive the company",
      text: "Short link domains paid years ahead, and a written plan to hand over redirects if we ever close.",
    },
    phishing: {
      title: "Protection from phishing",
      text: "Links checked against lists of harmful sites, and a reply to every report within 24 hours.",
    },
    minimalData: {
      title: "Minimum data about scans",
      text: "We record only the time, country and device of a scan. No IP addresses, no cookies on people who scan.",
    },
    correctCodes: {
      title: "Technically correct codes",
      text: "Made to the ISO/IEC 18004 standard with strong error correction, and a contrast check before you download.",
    },
    humanSupport: { title: "Support from a person", text: "A real person answers within 2 working days." },
  },
};

export default en;
export type CodexMessages = typeof en;
