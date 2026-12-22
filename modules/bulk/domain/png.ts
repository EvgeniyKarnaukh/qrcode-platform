import { crc32, deflateSync } from "node:zlib";

/**
 * A print-ready PNG of one code: two colours, one bit per pixel, so 1,000 pictures of 100 mm at
 * 300 dpi take a few seconds and a few megabytes. `modules[y][x]` = dark; the border is `margin` modules.
 */
const DPI = 300;
const PRINT_MM = 100;

export function codePng(modules: boolean[][], margin: number, foreground: string, background: string): Uint8Array {
  const cells = modules.length + margin * 2;
  // Whole pixels per module keep every edge sharp; rounding up keeps the picture at least 100 mm.
  const scale = Math.ceil(((PRINT_MM / 25.4) * DPI) / cells);
  const side = cells * scale;
  const stride = 1 + Math.ceil(side / 8); // filter byte, then 8 pixels per byte
  const data = Buffer.alloc(stride * side); // bit 0 = background

  modules.forEach((row, y) => {
    const line = Buffer.alloc(stride);
    row.forEach((dark, x) => {
      if (!dark) return;
      const from = (x + margin) * scale;
      for (let px = from; px < from + scale; px++) line[1 + (px >> 3)] |= 0x80 >> (px & 7);
    });
    for (let i = 0; i < scale; i++) line.copy(data, ((y + margin) * scale + i) * stride);
  });

  const header = Buffer.alloc(13);
  header.writeUInt32BE(side, 0);
  header.writeUInt32BE(side, 4);
  header[8] = 1; // bits per pixel
  header[9] = 3; // colours come from the palette
  const density = Buffer.alloc(9);
  const perMetre = Math.round(DPI / 0.0254);
  density.writeUInt32BE(perMetre, 0);
  density.writeUInt32BE(perMetre, 4);
  density[8] = 1; // unit: metre

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("pHYs", density),
    chunk("PLTE", Buffer.from(background.slice(1) + foreground.slice(1), "hex")),
    chunk("IDAT", deflateSync(data)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type: string, body: Buffer): Buffer {
  const out = Buffer.alloc(12 + body.length);
  out.writeUInt32BE(body.length, 0);
  out.write(type, 4, "ascii");
  body.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length);
  return out;
}
