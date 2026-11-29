/**
 * Emails we send (purchase confirmation, receipt) and the Supabase sign-in templates.
 * English is the source of truth. Placeholders in {braces} are filled by `fill()`.
 */
const en = {
  brand: "Lifetime QR Code",
  common: {
    help: "Questions? Reply to this email or write to {email}.",
    footerWhy: "You get this email because of a purchase or sign-in at {site}.",
    footerCompany: "{name} · Registered in Ireland, company no. {cro} · VAT {vat}",
    footerRefund:
      "Refunds: if your code does not work because of a fault on our side and we cannot fix it within 5 working days of your report, we refund in full.",
    refundPolicy: "Refund policy",
    terms: "Terms",
    testNotice: "Test purchase. No money was taken.",
  },
  code: {
    subject: "Your permanent QR code is ready: {link}",
    preheader: "Your code is live and paid for life. No subscription, no renewal.",
    badge: "Paid for life",
    heading: "Your permanent QR code is ready",
    intro:
      "Thank you for your purchase. Your code works right now and it never stops working: no subscription, no renewal, no scan limit.",
    qrAlt: "QR code that opens {link}",
    nameLabel: "Name",
    linkLabel: "Short link",
    opensLabel: "Opens",
    editNote: "You can change where the code leads at any time, for free. The printed code stays the same.",
    filesNote: "Your code is attached as PNG (screens and print) and SVG (designers and large print).",
    cta: "Open my dashboard",
    signInNote: "We send a one-time sign-in link to {email}. No password needed.",
  },
  pack: {
    subject: "{count} code credits are on your account",
    preheader: "Each credit makes one permanent QR code. Credits never expire.",
    badge: "Paid",
    heading: "{count} code credits are on your account",
    intro: "Thank you for your purchase. Each credit makes one permanent QR code, and credits never expire.",
    stepsTitle: "Make your codes in a minute",
    step1: "Paste a list of links, or upload a CSV file with names and links.",
    step2: "Every link becomes its own permanent code.",
    step3: "Download them all as one ZIP with SVG files and a list of short links.",
    cta: "Make my codes",
    signInNote: "The credits are on {email}. We send a one-time sign-in link there. No password needed.",
  },
  receipt: {
    title: "Receipt and VAT invoice",
    numberLabel: "Number",
    dateLabel: "Date of issue and supply",
    sellerLabel: "From",
    buyerLabel: "Billed to",
    buyerTaxIdLabel: "VAT ID",
    itemLabel: "Item",
    amountLabel: "Amount",
    itemSingle: "Permanent QR code, paid once for life",
    itemPack: "Pack of {count} permanent QR codes, paid once for life",
    subtotal: "Subtotal",
    discount: "Discount",
    net: "Total excl. VAT",
    vat: "VAT {rate} %",
    total: "Total paid",
    paidNote: "Paid in full on {date}. Prices include VAT.",
    view: "View or print this receipt",
    refunded: "This order was refunded.",
  },
  auth: {
    magicLinkSubject: "Your sign-in link for Lifetime QR Code",
    magicLinkPreheader: "One click and you are in. The link works once.",
    magicLinkHeading: "Sign in to Lifetime QR Code",
    magicLinkIntro: "Press the button to sign in. The link works once and expires in one hour.",
    magicLinkCta: "Sign in",
    confirmSubject: "Confirm your email for Lifetime QR Code",
    confirmPreheader: "One click to confirm your email and sign in.",
    confirmHeading: "Confirm your email",
    confirmIntro: "Press the button to confirm this email address and sign in. The link works once.",
    confirmCta: "Confirm and sign in",
    fallback: "If the button does not work, copy this link into your browser:",
    ignore: "If you did not ask for this, ignore this email. Nobody can sign in without the link.",
  },
};

export type EmailMessages = typeof en;
export default en;
