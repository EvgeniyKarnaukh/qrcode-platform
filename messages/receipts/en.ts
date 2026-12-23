/** Dashboard receipts: the list and the printable receipt (VAT invoice). English is the source of truth. */
const en = {
  nav: "Receipts",
  listTitle: "Receipts",
  listMetaTitle: "Receipts | Lifetime QR Code",
  listIntro: "Every purchase has a receipt that doubles as a VAT invoice. Open one to print it or save it as PDF.",
  empty: "No purchases on this account yet.",
  loading: "Loading your receipts…",
  backToCodes: "Back to my codes",
  backToList: "All receipts",
  open: "Open",
  print: "Print or save as PDF",
  notFound: "We could not find this receipt on your account.",
  statusRefunded: "Refunded",
  statusDisputed: "Payment disputed",
  testNotice: "Test purchase. No money was taken.",
  companyLine: "Registered in Ireland, company no. {cro}",
  linkMissing: "We cannot open Link’s invoice right now. You will find it in the email that Link sent you after the payment.",
};

export type ReceiptMessages = typeof en;
export default en;
