/** English texts for /pricing. Placeholders like {price} are filled with format(). */
const en = {
  meta: {
    title: "Pricing: permanent QR codes from €29 once, no subscription | Lifetime QR Code",
    description:
      "One permanent dynamic QR code for €29, packs of 10 and 50, and plans for teams. Pay once, edit the link any time, and it keeps working even if you stop paying us. Prices include VAT.",
  },
  nav: { pricing: "Pricing", freeGenerator: "Free generator", myCodes: "My codes" },
  hero: {
    title: "Pay once. It works forever.",
    lead: "Every paid code keeps redirecting for life, even if you never pay us again. Prices include VAT.",
  },
  packs: {
    title: "Permanent codes, one-time payment",
    once: "once",
    singleName: "One code",
    singleAudience: "For a single menu, sign or flyer",
    buySingle: "Buy one code",
    packName: "Pack of {count}",
    pack10Note: "€19.90 per code, save 31%",
    pack50Note: "€13.80 per code, save 52%",
    featuredBadge: "Best for small business",
    buyPack: "Buy {count} codes",
    comingSoon: "Coming soon. Tell me when",
    included: [
      "Edit the link any time after printing",
      "Download PNG and SVG",
      "No monthly fee, ever",
      "Never expires, never paused",
    ],
  },
  subs: {
    title: "For teams and agencies",
    lead: "Monthly tools on top of permanent codes. Opening soon: join the waitlist and we will email you when they open. If you cancel later, your codes keep working. Only the tools stop.",
    periodGroup: "Billing period",
    monthly: "Monthly",
    yearly: "Yearly, 2 months free",
    from: "from",
    perMonth: "per month",
    perYear: "per year",
    orPerMonth: "or €{price} per month",
    orPerYear: "or €{price} per year",
    joinWaitlist: "Join the {plan} waitlist",
    talkToUs: "Talk to us",
    business: {
      name: "Business",
      audience: "For one company with many codes",
      features: [
        "Permanent codes included every month",
        "Full scan statistics",
        "Your own domain on your codes",
        "Logo and brand colours saved",
        "Bulk create from a spreadsheet",
        "3 team members, support from a person",
      ],
    },
    agency: {
      name: "Agency",
      audience: "For studios managing client codes",
      features: [
        "Everything in Business",
        "Separate workspace per client",
        "White-label domain",
        "Client-ready scan reports",
        "10 team members",
        "API access",
      ],
    },
    partner: {
      name: "Partner",
      audience: "For print shops, sign makers and brands",
      features: ["API for volume", "Codes under your brand", "Service level agreement", "Contract and invoicing"],
    },
  },
  waitlist: {
    title: "Join the waitlist",
    lead: "Tell us which plan you need. We will write once when it opens, and we use your answer to decide what to build first. No other emails.",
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
    privacyBefore: "We keep your email only for this. See our ",
    privacyLink: "privacy notice",
    privacyAfter: ".",
    submit: "Join the waitlist",
    submitting: "Saving…",
    joinedTitle: "You are on the list",
    joinedText: "We will email {email} when {plan} opens. You can ask us to remove you at any time.",
    errors: {
      email: "Check the email address, like anna@yourcafe.com",
      plan: "Choose the plan you are interested in.",
      "company-too-long": "Use a shorter company name, up to 120 characters.",
      failed: "We could not save this right now. Please try again in a minute.",
    },
  },
  promise: {
    title: "Your QR code will never stop working. Even if you stop paying us.",
    text: "A paid code stops only if it is used for fraud, or the payment is refunded or disputed.",
    rulesLink: "Read the 10 rules we hold ourselves to",
  },
  faq: {
    title: "Pricing questions",
    items: [
      { q: "Do codes from a pack expire if unused?", a: "No. Use them whenever you like. Each code you make keeps working for life." },
      { q: "Can I get a VAT invoice?", a: "Yes. Add your company name and VAT number at checkout and the receipt shows them." },
      {
        q: "What happens when I cancel a subscription?",
        a: "Every code keeps redirecting and you can still change links. Team tools and bulk features stop.",
      },
      { q: "When do Business and Agency open?", a: "Soon. Join the waitlist and we will email you once when your plan opens." },
    ],
  },
};

export default en;
export type PricingMessages = typeof en;
