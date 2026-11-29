/**
 * qr-render: turns text into a QR picture (matrix, SVG) and builds the text
 * for free static codes (Wi-Fi, contact card, WhatsApp). Pure, safe anywhere.
 */
export type { ErrorCorrection, QrMatrix } from "./domain/matrix.ts";
export { createMatrix, MAX_PAYLOAD_BYTES, payloadBytes, QUIET_ZONE } from "./domain/matrix.ts";
export type { QrColors } from "./domain/svg.ts";
export { DEFAULT_COLORS, matrixToPath, matrixToSvg } from "./domain/svg.ts";
export { contrastRatio, getColorIssue } from "./domain/contrast.ts";
export type {
  ContactInput,
  PayloadIssue,
  PayloadResult,
  WhatsAppInput,
  WifiInput,
  WifiSecurity,
} from "./domain/payload.ts";
export {
  buildContactPayload,
  buildWhatsAppPayload,
  buildWifiPayload,
  normalizePhone,
} from "./domain/payload.ts";
