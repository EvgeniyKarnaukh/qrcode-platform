/**
 * qr-render: turns text into a QR picture (matrix, SVG) and builds the text
 * for free static codes (Wi-Fi, contact card, WhatsApp, text, email, phone, SMS, location). Pure, safe anywhere.
 */
export type { ErrorCorrection, QrMatrix } from "./domain/matrix.ts";
export { createMatrix, MAX_PAYLOAD_BYTES, payloadBytes, QUIET_ZONE } from "./domain/matrix.ts";
export type { QrColors } from "./domain/svg.ts";
export { DEFAULT_COLORS, matrixToPath, matrixToSvg } from "./domain/svg.ts";
export type { PrintLayout, PrintLayoutId } from "./domain/pdf.ts";
export { layoutPositions, matrixToPdf, PRINT_LAYOUTS } from "./domain/pdf.ts";
export { contrastRatio, getColorIssue } from "./domain/contrast.ts";
export type {
  ContactInput,
  EmailInput,
  LocationInput,
  PhoneInput,
  SmsInput,
  PayloadIssue,
  PayloadResult,
  WhatsAppInput,
  WifiInput,
  WifiSecurity,
} from "./domain/payload.ts";
export {
  buildContactPayload,
  buildEmailPayload,
  buildLocationPayload,
  buildPhonePayload,
  buildSmsPayload,
  buildTextPayload,
  buildWhatsAppPayload,
  buildWifiPayload,
  normalizePhone,
  parseLocation,
} from "./domain/payload.ts";
