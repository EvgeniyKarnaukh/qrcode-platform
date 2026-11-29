import { crc32, deflateSync } from "node:zlib";

/**
 * Minimal PNG writer for black-and-white pictures (QR codes in emails and attachments).
 * Greyscale, 8 bit, no dependencies. `pixels[y][x] === true` is a dark pixel.
 */
export function encodeMonochromePng(pixels: boolean[][], scale: number, dark = 0x14, light = 0xff): Buffer {
  const height = pixels.length * scale;
  const width = (pixels[0]?.length ?? 0) * scale;
  const stride = width + 1; // one filter byte per row
  const data = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const row = pixels[Math.floor(y / scale)];
    const offset = y * stride;
    data[offset] = 0; // filter: none
    for (let x = 0; x < width; x += 1) data[offset + 1 + x] = row[Math.floor(x / scale)] ? dark : light;
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 0; // colour type: greyscale
  header[10] = 0; // compression
  header[11] = 0; // filter
  header[12] = 0; // interlace

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(data, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type: string, body: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length, 0);
  const typeAndBody = Buffer.concat([Buffer.from(type, "ascii"), body]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndBody) >>> 0, 0);
  return Buffer.concat([length, typeAndBody, crc]);
}
