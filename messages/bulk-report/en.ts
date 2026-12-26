/** Downloading many codes at once (/dashboard/bulk) and the PDF report made for the customer who ordered them. */
const en = {
  bulk: {
    "balanceShort": {
      "one": "You have {count} credit. One code takes one.",
      "other": "You have {count} credits. One code takes one."
    },
    "addTitle": "Add your list",
    "addText": "A CSV file from Excel or Google Sheets, up to 1,000 links.",
    "dropHere": "Drop the file here",
    "chooseFile": "Choose a file",
    "pasteLinks": "Or paste links",
    "pasteTitle": "Paste links",
    "pasteText": "One per line. A name before the link is optional.",
    "next": "Next",
    "checking": "Checking your list…",
    "checkTitle": {
      "one": "{count} code to make",
      "other": "{count} codes to make"
    },
    "checkText": "Look through the list. We found no mistakes in the links.",
    "more": "and {count} more",
    "make": {
      "one": "Make {count} code",
      "other": "Make {count} codes"
    },
    "takes": {
      "one": "Takes {count} of your {balance} credits. You can change any link later.",
      "other": "Takes {count} of your {balance} credits. You can change any link later."
    },
    "fixTitle": "The list needs a fix",
    "otherList": "Choose another list",
    "ready": {
      "one": "{count} code is ready",
      "other": "{count} codes are ready"
    },
    "readyText": "One ZIP file with every picture for print, a spreadsheet and a PDF report for your customer.",
    "downloadAll": "Download all",
    "addNames": "Add names to the report",
    "onlyReport": "Only the report",
    "lost": "The connection was lost, and the codes may already be ready. Reload the page and look under “Earlier lists” before you try again.",
    "optional": "(optional)",
    "done": "Done"
  },
  download: {
    reportTitle: "Names on the report",
    reportHelp: "Optional. They appear on the first page of the PDF and are not saved.",
    project: "Project",
    customer: "Customer",
    earlier: "Earlier lists",
  },
  /** Printed in the PDF. "Customer" is the company or public body that ordered the codes from our user. */
  report: {
    title: "QR code report",
    project: "Project",
    customer: "Customer",
    codes: "Codes in this report",
    working: "Working codes on {date}",
    made: "Codes made on",
    shortLinks: "Short link address",
    damage: "Damage resistance",
    damageValue: "Error correction level Q: a code can still be read with up to about 25% of its data damaged",
    files: "Files",
    filesValue: "SVG for print at any size, PNG of at least 100 mm at 300 dpi, CSV list of all codes",
    service: "QR code service",
    serviceValue: "{brand}, {company}, Ireland. Company number {cro}, VAT number {vat}",
    promiseTitle: "How these codes work",
    promise: [
      "Each code opens a short link that leads to the address in the list. The address can be changed later without printing the code again.",
      "The codes have no expiry date and no yearly fee. They keep working even if the account that made them stops paying for a subscription.",
      "A code stops only if it is used for fraud or abuse, if its payment is refunded, or if its payment is disputed.",
    ],
    listTitle: "All codes",
    stopped: "Stopped",
    missingCharacters: "Some characters cannot be shown in this report and appear as “?”. The CSV list has the full names.",
    page: "Page {page} of {total}",
  },
};
export default en;
