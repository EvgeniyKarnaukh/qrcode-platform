/** Dashboard receipts: the list and the printable receipt (VAT invoice). English is the source of truth. */
const en = {
  "paidOn": "Paid on {date}",
  "savePdf": "Save as PDF",
  "openInvoice": "Open Link’s invoice",
  nav: "Receipts",
  listTitle: "Receipts",
  listMetaTitle: "Receipts | Lifetime QR Code",
  empty: "No purchases on this account yet.",
  loading: "Loading your receipts…",
  notFound: "We could not find this receipt on your account.",
  statusRefunded: "Refunded",
  statusDisputed: "Payment disputed",
  testNotice: "Test purchase. No money was taken.",
  companyLine: "Registered in Ireland, company no. {cro}",
  linkMissing: "We cannot open Link’s invoice right now. You will find it in the email that Link sent you after the payment.",
  openPlanInvoice: "Open the invoice",
  planInvoiceMissing: "We cannot open the invoice right now. Please try again later.",
};

export type ReceiptMessages = typeof en;
export default en;
