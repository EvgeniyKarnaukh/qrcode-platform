/**
 * qr-render: turns text into a QR picture (matrix, SVG) and builds the text
 * for free static codes (Wi-Fi, contact card, WhatsApp, text, email, phone, SMS, location),
 * plus styles (shapes, colours, centre logo, frame). Pure, safe anywhere.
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
export type { PresetIconId } from "./domain/icons.ts";
export { PRESET_ICON_IDS, PRESET_ICONS } from "./domain/icons.ts";
export type {
  CornerShape,
  LogoBox,
  ModuleShape,
  QrLogo,
  QrStyle,
  RenderOptions,
  StyledLayout,
  StylePreset,
} from "./domain/style.ts";
export {
  applyPreset,
  cleanFrameText,
  DEFAULT_STYLE,
  excavate,
  FRAME_TEXT_MAX,
  imageRect,
  isDefaultStyle,
  logoBox,
  LOGO_DATA_URL_MAX,
  parseQrStyle,
  presetOf,
  renderStyledSvg,
  STYLE_PRESETS,
  styledLayout,
  styleEcc,
} from "./domain/style.ts";
