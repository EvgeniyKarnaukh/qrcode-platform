/**
 * How a saved design points to its uploaded logo. In the browser and in forms a design carries the
 * picture itself (`{ kind: "image", dataUrl }`, see qr-render); in the database it carries the
 * file's id (`{ kind: "file", file }`). parseQrStyle does not know "file" on purpose: a form can
 * never claim somebody else's file.
 */
const PNG_PREFIX = "data:image/png;base64,";
const FILE_ID = /^[0-9a-f]{64}$/;

function logoOf(style: unknown): Record<string, unknown> | null {
  const logo = style && typeof style === "object" ? (style as { logo?: unknown }).logo : null;
  return logo && typeof logo === "object" ? (logo as Record<string, unknown>) : null;
}

/** Base64 of the PNG a design carries itself, or null. */
export function inlineLogo(style: unknown): string | null {
  const logo = logoOf(style);
  return logo?.kind === "image" && typeof logo.dataUrl === "string" && logo.dataUrl.startsWith(PNG_PREFIX)
    ? logo.dataUrl.slice(PNG_PREFIX.length)
    : null;
}

/** Id of the stored file a design points to, or null. */
export function logoFileId(style: unknown): string | null {
  const logo = logoOf(style);
  return logo?.kind === "file" && typeof logo.file === "string" && FILE_ID.test(logo.file) ? logo.file : null;
}

export const withLogoFile = (style: object, file: string): object => ({ ...style, logo: { kind: "file", file } });

export const withInlineLogo = (style: unknown, png: string): object => ({
  ...(style as object),
  logo: { kind: "image", dataUrl: PNG_PREFIX + png },
});

/** Object key in R2. */
export const logoKey = (id: string) => `logos/${id}.png`;
