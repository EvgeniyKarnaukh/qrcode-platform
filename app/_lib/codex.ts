/** Our public rules for QR codes. Change a status only when the product really does it. */
export type RuleStatus = "live" | "with-plans" | "building";

export const RULE_STATUS: Record<RuleStatus, { label: string; className: string }> = {
  live: { label: "In place", className: "bg-evergreen-soft text-evergreen-deep" },
  "with-plans": { label: "From day one of plans", className: "bg-ground text-ink-soft border border-line-strong" },
  building: { label: "In progress", className: "bg-ground text-ink-soft border border-line-strong" },
};

/**
 * The 10 rules (draft 1.0 from the business plan). Single source for the home page and /codex.
 * Mark a rule "live" only when the product really does it.
 */
export const CODEX_RULES: { title: string; text: string; status: RuleStatus }[] = [
  {
    title: "A printed code never switches off",
    text: "Even if you stop paying. After a plan ends, the code keeps opening your last link.",
    status: "live",
  },
  {
    title: "No hidden trials",
    text: "You see the price before you make a code. Nothing turns into a paid plan without your yes.",
    status: "live",
  },
  {
    title: "A reminder before every renewal",
    text: "An email before each charge, for companies too.",
    status: "with-plans",
  },
  {
    title: "Cancel in two clicks",
    text: "No phone calls, no chain of retention offers.",
    status: "with-plans",
  },
  {
    title: "Your codes belong to you",
    text: "Use your own domain, and export every code and link as CSV or JSON.",
    status: "building",
  },
  {
    title: "Codes outlive the company",
    text: "Short link domains paid years ahead, and a written plan to hand over redirects if we ever close.",
    status: "building",
  },
  {
    title: "Protection from phishing",
    text: "Links checked against lists of harmful sites, and a reply to every report within 24 hours.",
    status: "building",
  },
  {
    title: "Minimum data about scans",
    text: "We record only the time, country and device of a scan. No IP addresses, no cookies on people who scan.",
    status: "live",
  },
  {
    title: "Technically correct codes",
    text: "Made to the ISO/IEC 18004 standard with strong error correction, and a contrast check before you download.",
    status: "live",
  },
  {
    title: "Support from a person",
    text: "A real person answers within 2 working days.",
    status: "building",
  },
];
