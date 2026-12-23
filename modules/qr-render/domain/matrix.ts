import { encode } from "uqr";

export type ErrorCorrection = "L" | "M" | "Q" | "H";

export interface QrMatrix {
  /** Modules per side, without the quiet zone. */
  size: number;
  /** `true` = dark module. Row-major: modules[y][x]. */
  modules: boolean[][];
}

/** The QR standard asks for a 4-module light border so every scanner finds the code. */
export const QUIET_ZONE = 4;

/** Byte-mode capacity of version 40, the largest code, per level. */
const MAX_PAYLOAD_BYTES: Record<ErrorCorrection, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 };

/** Text length after UTF-8 encoding decides. Check it before createMatrix, which throws on longer text. */
export function fitsInCode(text: string, ecc: ErrorCorrection): boolean {
  return new TextEncoder().encode(text).length <= MAX_PAYLOAD_BYTES[ecc];
}

/**
 * Encodes text into a QR matrix. Level M by default: survives 15 % damage
 * (dirt, scratches, a folded flyer) and keeps codes small enough to print.
 */
export function createMatrix(text: string, ecc: ErrorCorrection = "M"): QrMatrix {
  const result = encode(text, { ecc, border: 0, boostEcc: false });
  return { size: result.size, modules: result.data };
}
