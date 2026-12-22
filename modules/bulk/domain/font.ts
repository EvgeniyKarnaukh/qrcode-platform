/** Reads what a PDF needs from a TrueType font: which glyph shows a character, and how wide it is. */
export interface Font {
  data: Uint8Array;
  /** 0 when the font has no such character. */
  glyph(codePoint: number): number;
  /** Glyph width in thousandths of the font size. */
  width(glyph: number): number;
  ascent: number;
  descent: number;
  box: [number, number, number, number];
}

export function readFont(data: Uint8Array): Font {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const tables = new Map<string, number>();
  for (let i = 0; i < view.getUint16(4); i++) {
    const at = 12 + i * 16;
    tables.set(String.fromCharCode(...data.subarray(at, at + 4)), view.getUint32(at + 8));
  }
  const table = (name: string) => {
    const at = tables.get(name);
    if (at === undefined) throw new Error(`font has no ${name} table`);
    return at;
  };

  const head = table("head");
  const unit = 1000 / view.getUint16(head + 18);
  const hhea = table("hhea");
  const hmtx = table("hmtx");
  const metrics = view.getUint16(hhea + 34);
  const glyphs = readCmap(view, table("cmap"));
  const scaled = (at: number) => Math.round(view.getInt16(at) * unit);

  return {
    data,
    glyph: (codePoint) => glyphs.get(codePoint) ?? 0,
    width: (glyph) => view.getUint16(hmtx + Math.min(glyph, metrics - 1) * 4) * unit,
    ascent: scaled(hhea + 4),
    descent: scaled(hhea + 6),
    box: [scaled(head + 36), scaled(head + 38), scaled(head + 40), scaled(head + 42)],
  };
}

/** Character map, format 4: every character of the languages the site speaks. */
function readCmap(view: DataView, cmap: number): Map<number, number> {
  const glyphs = new Map<number, number>();
  for (let i = 0; i < view.getUint16(cmap + 2); i++) {
    const at = cmap + view.getUint32(cmap + 4 + i * 8 + 4);
    if (view.getUint16(at) !== 4) continue;
    const segments = view.getUint16(at + 6) / 2;
    const ends = at + 14;
    const starts = ends + segments * 2 + 2;
    const deltas = starts + segments * 2;
    const offsets = deltas + segments * 2;
    for (let s = 0; s < segments; s++) {
      const start = view.getUint16(starts + s * 2);
      const end = view.getUint16(ends + s * 2);
      const delta = view.getUint16(deltas + s * 2);
      const offset = view.getUint16(offsets + s * 2);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        const raw = offset === 0 ? c : view.getUint16(offsets + s * 2 + offset + (c - start) * 2);
        const glyph = offset !== 0 && raw === 0 ? 0 : (raw + delta) & 0xffff;
        if (glyph) glyphs.set(c, glyph);
      }
    }
    return glyphs;
  }
  throw new Error("font has no usable character map");
}
