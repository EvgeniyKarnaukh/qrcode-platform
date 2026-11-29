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

/** Byte-mode capacity of version 40 at level M, after UTF-8 encoding. */
export const MAX_PAYLOAD_BYTES = 2331;

export function payloadBytes(text: string): number {
  return new TextEncoder().encode(text).length;
}

/**
 * Encodes text into a QR matrix. Level M by default: survives 15 % damage
 * (dirt, scratches, a folded flyer) and keeps codes small enough to print.
 */
export function createMatrix(text: string, ecc: ErrorCorrection = "M"): QrMatrix {
  const result = encode(text, { ecc, border: 0, boostEcc: false });
  return { size: result.size, modules: result.data };
}
