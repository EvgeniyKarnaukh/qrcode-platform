import { DEFAULT_STYLE, parseQrStyle, type QrStyle } from "@/modules/qr-render";

export const KIT_NAME_MAX = 60;
export type KitError = "signedOut" | "notAllowed" | "notIncluded" | "badName" | "badStyle" | "limit" | "notFound" | "failed";
export interface BrandKit { id: string; name: string; style: QrStyle; createdAt: string; updatedAt: string }
export interface KitView { included: boolean; editable: boolean; limit: number; kits: BrandKit[] }
export type KitResult<T = object> = ({ ok: true } & T) | { ok: false; error: KitError };

export function normalizeKitName(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const name = input.trim().replace(/\s+/g, " ");
  return name.length >= 1 && name.length <= KIT_NAME_MAX ? name : null;
}

export function parseKitStyle(input: unknown): QrStyle | null {
  if (input === "") return parseQrStyle(DEFAULT_STYLE);
  if (typeof input !== "string" || input.length > 300_000) return null;
  try {
    const raw: unknown = JSON.parse(input);
    return raw && typeof raw === "object" && !Array.isArray(raw) ? parseQrStyle(raw) : null;
  } catch {
    return null;
  }
}

/** The kit a code already wears: the first one whose design is the same as the code's. */
export function kitWithStyle(kits: readonly BrandKit[], style: QrStyle): BrandKit | undefined {
  const wanted = JSON.stringify(parseQrStyle(style));
  return kits.find((kit) => JSON.stringify(parseQrStyle(kit.style)) === wanted);
}

export const hasKitRoom = (used: number, limit: number) => used < limit;
