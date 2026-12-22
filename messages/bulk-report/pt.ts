/** Downloading many codes at once (/dashboard/bulk) and the PDF report made for the customer who ordered them. */
const en = {
  download: {
    readyBody:
      "The ZIP has each code as SVG and PNG, a spreadsheet saying which file opens which link, and a PDF report for your customer. You can change any link later in My codes.",
    reportTitle: "Names on the report",
    reportHelp: "Optional. They appear on the first page of the PDF and are not saved.",
    project: "Project",
    customer: "Customer",
    reportOnly: "Download only the PDF report",
    earlier: "Earlier lists",
    earlierHelp: "Open a list to download its codes and report again.",
    list: { one: "{count} code, {date}", other: "{count} codes, {date}" },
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
