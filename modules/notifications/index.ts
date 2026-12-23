/**
 * notifications: branded email building blocks (pure, safe anywhere).
 * Sending lives in ./server.ts. Each module writes its own emails from these blocks.
 */
export type { SafeHtml } from "./domain/html.ts";
export {
  badge,
  button,
  card,
  EMAIL_COLORS,
  emailDocument,
  escapeHtml,
  fill,
  heading,
  html,
  image,
  lines,
  link,
  list,
  notice,
  paragraph,
  plainText,
  raw,
  rows,
  subheading,
} from "./domain/html.ts";
export { emailFooter, emailFooterText } from "./domain/footer.ts";
export type {
  CodePurchaseEmail,
  PackPurchaseEmail,
  PurchaseEmail,
  Receipt as ReceiptView,
  RenderedEmail,
  Seller,
} from "./domain/purchase.ts";
export {
  buyerLines,
  countryName,
  formatMoney,
  formatReceiptDate,
  itemLabel, receiptItemLabel,
  receiptDateRow,
  receiptRows,
  renderPurchaseEmail,
} from "./domain/purchase.ts";
export { renderAuthTemplate, type AuthTemplateKind } from "./domain/auth.ts";
