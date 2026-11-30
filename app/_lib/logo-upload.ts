import { LOGO_DATA_URL_MAX } from "@/modules/qr-render";

export const LOGO_FILE_MAX_BYTES = 5 * 1024 * 1024;

export type LogoUploadResult = { ok: true; dataUrl: string } | { ok: false; issue: "too-big" | "unreadable" };

/**
 * Turns an uploaded PNG, JPG, WebP or SVG into our own small PNG (max 256 px).
 * The browser draws it, so scripts inside an SVG never run and never reach
 * our pages or downloads; the stored copy is always a plain PNG.
 */
export async function logoFromFile(file: File): Promise<LogoUploadResult> {
  if (file.size > LOGO_FILE_MAX_BYTES) return { ok: false, issue: "too-big" };
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
    // SVGs without a size report 0: draw them at full size.
    const w = img.naturalWidth || 256;
    const h = img.naturalHeight || 256;
    for (const max of [256, 192, 128]) {
      const scale = Math.min(1, max / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return { ok: false, issue: "unreadable" };
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      if (dataUrl.length <= LOGO_DATA_URL_MAX) return { ok: true, dataUrl };
    }
    return { ok: false, issue: "too-big" };
  } catch {
    return { ok: false, issue: "unreadable" };
  } finally {
    URL.revokeObjectURL(url);
  }
}
