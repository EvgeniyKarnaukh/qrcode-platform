/** "Report a QR code" page (English source). */
const en = {
  metaTitle: "Report a QR code | Lifetime QR Code",
  metaDescription:
    "Scanned a QR code that led to a fake or dangerous page? Tell us. We check every report within 24 hours.",
  title: "Report a QR code",
  lead: "Did a code from us open a fake login, a scam or a download you did not expect? Tell us. A person checks every report within 24 hours, and if the page is dangerous we pause the code at once.",
  safetyTip: "If you typed a password or card number on that page, change the password and call your bank now.",
  form: {
    codeLabel: "Link printed under the code",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "It is printed under the QR code. Scanning the code with your camera also shows it.",
    categoryLabel: "What is wrong",
    categories: {
      phishing: "Fake login or payment page (phishing)",
      malware: "It downloads something harmful",
      scam: "Scam or fraud",
      illegal: "Illegal content",
      other: "Something else",
    },
    detailsLabel: "What happened (optional)",
    detailsPlaceholder: "Where you found the code and what the page asked for.",
    emailLabel: "Your email (optional)",
    emailHelp: "Only if you want to hear what we decided. We do not use it for anything else.",
    submit: "Send report",
    sending: "Sending…",
    doneTitle: "Thank you. We have your report.",
    doneText: "A person will check it within 24 hours.",
    donePaused: "Google confirms the page is dangerous, so we have already paused this code.",
    another: "Report another code",
    errors: {
      "code-missing": "Enter the link printed under the code.",
      "code-invalid": "This does not look like one of our links. It looks like ltqr.net/AB3DEF7.",
      category: "Choose what is wrong.",
      "details-too-long": "Please keep it under 2,000 characters.",
      "email-invalid": "Check the email address, or leave it empty.",
      "unknown-code":
        "We could not find this code. Check the letters under the code. Codes from other services are reported to that service.",
      "rate-limited": "Too many reports from your network in the last hour. Please try again later.",
      server: "Something went wrong on our side. Please try again in a minute.",
    },
  },
  footerLink: "Report a QR code",
};
export default en;
