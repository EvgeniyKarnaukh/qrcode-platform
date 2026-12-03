/** Safety emails (English source). Placeholders in {braces}. */
const en = {
  ownerPausedSubject: "Your QR code {slug} is paused for a safety review",
  ownerPausedBody:
    "Hello,\n\nYour permanent QR code {link} is paused because {reason}.\n\nWhile it is paused, people who scan it see a safety notice instead of your page. We review every pause within 24 hours. If the link is safe, reply to this email and tell us; if it was hacked or changed, fix the page and reply, and we turn the code back on.\n\nYour code, your printed stickers and your short link stay yours. Nothing is deleted.\n\n{brand}",
  ownerRestoredSubject: "Your QR code {slug} works again",
  ownerRestoredBody: "Hello,\n\nThe safety review of your QR code {link} is finished. It opens your page again.\n\n{brand}",
  reasonLinkCheck: "Google flagged the page it opens as unsafe ({threats})",
  reasonReport: "someone reported it and we are checking the page it opens",
  reasonManual: "our team is checking the page it opens",
  adminReportSubject: "[Abuse report] {slug} · {category} · answer by {due}",
  adminReportBody:
    "New abuse report.\n\nCode: {slug}\nOpens: {destination}\nCategory: {category}\nDetails: {details}\nReporter: {reporter}\nAutomatic check: {check}\nCode status now: {status}\n\nDecide in the admin panel: {adminUrl}",
  adminPausedSubject: "[Auto-pause] {slug} flagged unsafe by Google",
  adminPausedBody:
    "Code {slug} was paused automatically.\n\nOpens: {destination}\nThreats: {threats}\nOwner: {owner}\n\nReview within 24 hours: {adminUrl}",
  adminDigestSubject: "[Safety] {open} open reports, {overdue} past 24 hours",
  adminDigestBody:
    "Daily safety summary.\n\nOpen reports: {open}\nPast the 24-hour promise: {overdue}\nLinks checked today: {checked}\nNewly flagged and paused: {paused}\nChecks that failed (retry tomorrow): {errors}\n\n{adminUrl}",
  none: "none",
};
export default en;
