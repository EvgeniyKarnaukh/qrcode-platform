/** Weekly scan digest email. English source; {placeholders} are filled by format(). */
const weeklyDigest = {
  subject: { one: "Your QR codes: {count} scan last week", other: "Your QR codes: {count} scans last week" },
  preheader: "Scans from {from} to {to}.",
  heading: "Last week in scans",
  period: "{from} to {to} (UTC)",
  total: { one: "{count} scan", other: "{count} scans" },
  changeUp: "{percent}% more than the week before",
  changeDown: "{percent}% fewer than the week before",
  changeSame: "Same as the week before",
  changeNew: "No scans the week before",
  colCode: "Code",
  colScans: "Scans",
  colBefore: "Week before",
  more: { one: "and {count} more code", other: "and {count} more codes" },
  openStats: "See all stats",
  privacy: "We count scans without storing IP addresses or tracking the people who scan.",
  why: "You get this email because you own codes at Lifetime QR Code that were scanned recently.",
  unsubscribe: "Stop weekly emails",
};

export default weeklyDigest;
