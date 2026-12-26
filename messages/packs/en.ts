/** Texts for packs of codes (/packs), making many codes (/dashboard/bulk) and credits elsewhere. */
const en = {
  packDone: {
    "title": {
      "one": "{count} code is yours",
      "other": "{count} codes are yours"
    },
    "text": "Use them now or later. They never expire.",
    "oneByOne": "One by one"
  },

  meta: {
    title: "QR code packs: 10 for {price10}, 50 for {price50} | {brand}",
    description:
      "Buy permanent dynamic QR codes in packs and make them one by one, from a list or CSV file. One payment, no subscription or renewal.",
    doneTitle: "Your codes pack | {brand}",
    bulkTitle: "Make many codes | {brand}",
  },
  nav: { oneCode: "One code", myCodes: "My codes", buyPack: "Buy a pack" },

  packs: {
    title: "More codes, lower price per code",
    lead: "A pack adds credits to your account. Each credit makes one permanent QR code, whenever you need it: one by one, from a pasted list or from a CSV file. Credits do not expire.",
    canceled: "Payment was cancelled, nothing was charged.",
    balance: { one: "You have {count} credit left.", other: "You have {count} credits left." },
    makeNow: "Make codes now",
    save: "Save {percent}%",
    once: "once, VAT included",
    perCode: "{perCode} per code instead of {single}.",
    pack_10: { title: "10 permanent codes", fit: "Tables, rooms, a small shop or a few listings." },
    pack_50: { title: "50 permanent codes", fit: "Venues, estate agents, products, events." },
    buy: "Buy {count} codes",
    opening: "Opening secure payment…",
    consent: "I want to make codes right away. I agree that my 14-day right to cancel ends for each code when I make it.",
    accept: "By paying, you accept the {terms} and the {refund}.",
    terms: "Terms",
    refund: "refund policy",
    errors: {
      "bad-sku": "Choose a pack.",
      consent: "Please tick the box to confirm. We need your agreement to deliver codes right away.",
      "checkout-failed": "We could not open the payment page. Please try again in a minute.",
    },
    promise: "A paid code keeps working even if you stop paying us. Only abuse, a full refund or a payment dispute can stop it, as our terms explain.",
    points: [
      "Change any code's link after printing, as often as you like",
      "Make many codes at once and download them as one ZIP of print-ready SVG files",
      "No subscription, no renewal, no expiry date, for the codes or the credits",
    ],
  },

  done: {
    confirming: "Confirming your payment…",
    processingTitle: "Payment is processing",
    processingBody: "Your bank is still confirming the payment. The credits appear on your account as soon as it clears.",
    checkAgain: "Check again",
    notFoundTitle: "We could not find this payment",
    notFoundBody: "If you paid, your credits are safe. Sign in with the email you paid with to see them.",
    signIn: "Sign in",
    balance: { one: "You now have {count} credit.", other: "You now have {count} credits." },
    makeCodes: "Make my codes",
    otherEmail: "The credits are on {email}. Sign in with that email to use them. We send a one-time link, no password needed.",
    signInAndMake: "Sign in and make my codes",
  },

  bulk: {
    title: "Make many codes",
    loading: "Loading your credits…",
    noCredits: "You have no credits left. {link} to make codes in bulk.",
    buyLink: "Buy 10 or 50 codes",
    form: {
      listLabel: "Links, one per line",
      placeholder: "https://yourcafe.com/menu\nTable 2, https://yourcafe.com/table-2",
      making: "Making your codes…",
      rowProblem: "Line {line}: “{value}”. {problem}",
      rowProblemEmpty: "Line {line}: {problem}",
      errors: {
        "signed-out": "Your session ended. Sign in again.",
        "file-too-big": "This file is too big. Upload at most 1,000 rows.",
        failed: "We could not make the codes. No credits were taken. Please try again.",
        empty: "Add at least one link, one per line, or upload a CSV file.",
        "too-many-rows": "That is more than 1,000 codes. Split the list and make them in parts.",
        "no-link-column": "We could not find a link column. Name it url or link, or put one link per line.",
        "not-enough-credits": "This list needs {needed} credits and you have {balance}. Buy a pack or shorten the list.",
        "invalid-rows": { one: "{count} row needs a fix. No code was made yet.", other: "{count} rows need a fix. No code was made yet." },
      },
      destination: {
        empty: "Enter the link this code should open.",
        "too-long": "This link is too long. Use a shorter address.",
        "control-characters": "The link has hidden characters. Paste it again or type it.",
        "not-http": "Use a web address that starts with https://",
        "not-https": "Use a secure address that starts with https://. Permanent codes open only encrypted sites, to keep the people who scan them safe.",
        credentials: "Remove the name and @ before the address. Links like this are used to fake trusted sites.",
        "incomplete-host": "Add the full address, like https://yourcafe.com",
        invalid: "This does not look like a web address. Try https://yourcafe.com",
        unsafe: "Google lists this page as dangerous (phishing or malware), so a code cannot open it.",
      },
    },
  },

  /** Bits shown on My codes and on /create when the account has credits. */
  credits: {
    dashboardNote: { one: "You have {count} code credit from your pack.", other: "You have {count} code credits from your pack." },
    makeCodes: "Make codes",
    makeMany: "Make many",
    downloadAll: "Download all as ZIP",
    packsLink: "Packs of 10 and 50",
    createMore: "Need more? {link}",
    createMoreLink: "10 codes for {price10}, 50 for {price50}",
    useCredit: { one: "Use 1 credit ({count} left)", other: "Use 1 credit ({count} left)" },
    making: "Making your code…",
    errors: {
      "signed-out": "Your session ended. Sign in again to use your credits.",
      "no-credits": "You have no credits left. Pay for this code or buy a pack.",
      unsafe:
        "Google lists this page as dangerous (phishing or malware), so a code cannot open it. If it is your site, check it in Google Search Console, then try again.",
      failed: "We could not make the code. No credit was taken. Please try again.",
    },
    packPaidTitle: "Your pack is paid",
    packPaidBody: "{count} code credits are on {email}.",
  },
};
export default en;
