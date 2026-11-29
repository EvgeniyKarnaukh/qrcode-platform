/** WCAG relative luminance contrast between two #rrggbb colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = Number.parseInt(hex.slice(1), 16);
    const channel = (c: number) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Scanners need dark modules on a light ground with clear contrast.
 * Inverted codes fail on many older phones, so we flag them too.
 */
export function getColorIssue(foreground: string, background: string): "low-contrast" | "inverted" | null {
  if (contrastRatio(foreground, background) < 4) return "low-contrast";
  const darker = (hex: string) => Number.parseInt(hex.slice(1), 16);
  const lumOf = (hex: string) => {
    const n = darker(hex);
    return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
  };
  if (lumOf(foreground) > lumOf(background)) return "inverted";
  return null;
}
