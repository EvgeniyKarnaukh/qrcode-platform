/** Free GS1 Digital Link generator. "GTIN" and "GS1 Digital Link" are names: do not translate them. */
const en = {
  website: {
    label: "Your website",
    hint: "The domain only. The link will open on this site.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Product number (GTIN)",
    hint: "The 8, 12, 13 or 14 digits under the barcode",
    placeholder: "9520123456788",
  },
  more: "Batch, serial number, expiry date (optional)",
  moreHint: "Every batch or item then needs its own code. Leave this empty to use one code for the whole product.",
  batch: { label: "Batch or lot number", placeholder: "ABC123" },
  serial: { label: "Serial number", placeholder: "00042" },
  expiry: { label: "Expiry date" },
  issues: {
    "gtin-length": "A product number has 8, 12, 13 or 14 digits. Copy it from under the barcode.",
    "gtin-check-digit": "The last digit does not match the others. Check the number for a typo.",
    "gtin-restricted": "This number is for use inside a shop or company, or for coupons. Use the number GS1 gave you for this product.",
    "website-not-domain": "Use only the domain, without a page after it, like yourbrand.com",
    "batch-invalid": "Up to 20 characters: letters without accents, digits and common signs. No spaces.",
    "serial-invalid": "Up to 20 characters: letters without accents, digits and common signs. No spaces.",
    "expiry-invalid": "Choose a real date.",
  },
  resultLabel: "Link in the code",
  openLink: "Open this link to test it",
  serverNote: {
    title: "Before you print: this link must open on your website",
    text: "Your website has to show a page at this address, or redirect it to the product page. Ask the person who runs your site to set it up, then test the link.",
  },
};

export default en;
