/** Scan stats in the dashboard. English source of truth. */
const analytics = {
  "scansPlain": {
    "one": "scan",
    "other": "scans"
  },
  "scansMore": {
    "one": "scan, {percent}% more than the {days} days before",
    "other": "scans, {percent}% more than the {days} days before"
  },
  "scansLess": {
    "one": "scan, {percent}% fewer than the {days} days before",
    "other": "scans, {percent}% fewer than the {days} days before"
  },
  "scansSame": {
    "one": "scan, as many as the {days} days before",
    "other": "scans, as many as the {days} days before"
  },
  "scansNone": {
    "one": "scan, none in the {days} days before",
    "other": "scans, none in the {days} days before"
  },
  "shortDays": "{days} d",
  "shortMonths": "{months} m",
  "shortYear": "1 y",
  "today": "Today",
  "downloadTable": "Download as a table",
  "perDay": "Scans per day",
  "stopEmail": "Stop the weekly email",
  "startEmail": "Send me a weekly email",
  "stopCounting": "Stop counting scans",
  "countAgain": "Count scans again",
  "stopTitle": "Stop counting scans?",
  "stopText": "New scans will not be counted. The code keeps working as usual.",
  "stopYes": "Stop counting",
  "backToCode": "Back to the code",
  "breakdown": "Breakdown",
  "options": "Options for scans",
  "otherRows": "Other",
  "utcNote": "Days are counted in UTC.",
  metaTitle: "Scans | {brand}",
  loading: "Loading scans…",
  shareValue: "{scans} · {percent}%",
  unsubscribeMetaTitle: "Weekly emails | {brand}",
  periodLabel: "Period",
  periodDays: "{days} days",
  noScans: "No scans in this period yet. Scans show up here within a minute.",
  colDay: "Day",
  colScans: "Scans",
  byCountry: "Countries",
  byDevice: "Devices",
  byOs: "Systems",
  unknownCountry: "Unknown",
  device: { mobile: "Phone", tablet: "Tablet", desktop: "Computer", other: "Other" },
  os: { ios: "iOS", android: "Android", windows: "Windows", macos: "macOS", linux: "Linux", other: "Other" },
  privacyTitle: "How we count",
  privacyText:
    "We count each scan once by day, country and type of device. We never store IP addresses, cookies or anything that identifies the person who scanned. Link previews and bots are not counted.",
  countingOn: "Scan counting is on",
  countingOff: "Scan counting is off",
  countingOffHint: "New scans are not counted. The code keeps working as usual.",
  digestOn: "Every Monday you get a short email with last week's scans.",
  digestOff: "Weekly emails are off.",
  cardScans: { one: "{count} scan in 30 days", other: "{count} scans in 30 days" },
  compactScans: { one: "{count} scan", other: "{count} scans" },
  compactScanPeriod: { one: "{count} in 30 days", other: "{count} in 30 days" },
  cardStats: "Scans",
  cardCountingOff: "Counting off",
  unsubscribeTitle: "Weekly emails",
  unsubscribeConfirm: "Stop the weekly scan emails for this account?",
  unsubscribeButton: "Stop weekly emails",
  unsubscribeDone: "Done. You will not get weekly scan emails any more. You can turn them back on in your dashboard.",
  unsubscribeInvalid: "This link is not valid. Sign in to change your email settings.",
  "advancedNote": "Longer periods, comparisons and daily scan downloads are included in Business and Agency.",
  "seePlans": "See plans",
};

export default analytics;
