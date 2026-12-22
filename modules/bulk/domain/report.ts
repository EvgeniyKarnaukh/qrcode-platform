import { deflateSync } from "node:zlib";
import type { Font } from "./font.ts";

/**
 * The PDF report a sign maker or agency hands to its customer: a first page with the facts, then every
 * code with its picture, number, name, short link and link. Vector pictures and embedded fonts, so it
 * prints sharp and the text can be searched. Written by hand, no dependencies.
 */

export interface ReportCode {
  position: number;
  name: string | null;
  shortLink: string;
  /** Null for codes that open a page made by us instead of a link. */
  destination: string | null;
  working: boolean;
  /** Dark modules, without the quiet zone. */
  modules: boolean[][];
}

/** Ready texts in the reader's language; this file decides only where they go. */
export interface ReportTexts {
  brand: string;
  title: string;
  /** Label and value rows on the first page. */
  facts: { label: string; value: string }[];
  promiseTitle: string;
  promise: string[];
  listTitle: string;
  stopped: string;
  /** Shown when a name has characters the font lacks (they print as "?"). */
  missingCharacters: string;
  page(page: number, total: number): string;
}

const MM = 72 / 25.4;
const WIDTH = 210;
const HEIGHT = 297;
const MARGIN = 16;
const INK = "0.078 0.106 0.169";
const MUTED = "0.33 0.37 0.45";
const RED = "0.70 0.15 0.12";
const LINE = "0.85 0.87 0.90";

const COLUMNS = 2;
const ROWS = 10;
const LIST_TOP = 32;
const ROW_HEIGHT = 24.5;
const COLUMN_WIDTH = (WIDTH - MARGIN * 2) / COLUMNS;
const CODE_SIDE = 21;
const QUIET = 4;
const CODES_PER_PAGE = COLUMNS * ROWS;

type Weight = "regular" | "bold";

class Text {
  readonly used = new Map<number, number>();
  missing = false;
  readonly font: Font;
  constructor(font: Font) {
    this.font = font;
  }

  private glyphs(text: string): number[] {
    return Array.from(text.normalize("NFC"), (character) => {
      const codePoint = character.codePointAt(0)!;
      let glyph = this.font.glyph(codePoint);
      if (glyph === 0) {
        this.missing = true;
        glyph = this.font.glyph(63);
        this.used.set(glyph, 63);
      } else this.used.set(glyph, codePoint);
      return glyph;
    });
  }

  /** Width in millimetres at `size` points. */
  measure(text: string, size: number): number {
    let sum = 0;
    for (const character of text) sum += this.font.width(this.font.glyph(character.codePointAt(0)!) || this.font.glyph(63));
    return (sum * size) / 1000 / MM;
  }

  hex(text: string): string {
    return this.glyphs(text).map((glyph) => glyph.toString(16).padStart(4, "0")).join("");
  }
}

const n = (value: number) => String(Math.round(value * 1000) / 1000);

export function buildReport(texts: ReportTexts, codes: ReportCode[], fonts: { regular: Font; bold: Font }): Uint8Array {
  const type: Record<Weight, Text> = { regular: new Text(fonts.regular), bold: new Text(fonts.bold) };
  const listPages = Math.ceil(codes.length / CODES_PER_PAGE);
  const total = 1 + listPages;

  /** One line of text with its baseline `top` millimetres from the top edge. */
  const write = (value: string, left: number, top: number, size: number, weight: Weight = "regular", color = INK) =>
    `BT ${color} rg /${weight === "bold" ? "B" : "R"} ${size} Tf ${n(left * MM)} ${n((HEIGHT - top) * MM)} Td <${type[weight].hex(value)}> Tj ET`;
  const footer = (page: number) => [
    write(texts.brand, MARGIN, HEIGHT - 10, 8, "regular", MUTED),
    write(
      texts.page(page, total),
      WIDTH - MARGIN - type.regular.measure(texts.page(page, total), 8),
      HEIGHT - 10,
      8,
      "regular",
      MUTED,
    ),
  ];
  const rule = (top: number) => `${LINE} RG 0.5 w ${n(MARGIN * MM)} ${n((HEIGHT - top) * MM)} m ${n((WIDTH - MARGIN) * MM)} ${n((HEIGHT - top) * MM)} l S`;

  const list: string[] = [];
  for (let page = 0; page < listPages; page++) {
    const out = [write(texts.listTitle, MARGIN, 23, 13, "bold")];
    codes.slice(page * CODES_PER_PAGE, (page + 1) * CODES_PER_PAGE).forEach((code, index) => {
      // Down the first column, then the second: numbers read like a list.
      const left = MARGIN + Math.floor(index / ROWS) * COLUMN_WIDTH;
      const top = LIST_TOP + (index % ROWS) * ROW_HEIGHT;
      const textLeft = left + CODE_SIDE + 2;
      const room = COLUMN_WIDTH - CODE_SIDE - 5;
      out.push(drawModules(code.modules, left, top));
      const heading = code.name ? `${code.position}. ${code.name}` : `${code.position}.`;
      let line = top + 4.5;
      for (const part of wrap(type.bold, heading, 9, room, 2)) {
        out.push(write(part, textLeft, line, 9, "bold"));
        line += 3.8;
      }
      out.push(write(fit(type.regular, code.shortLink, 8, room), textLeft, line, 8));
      line += 3.5;
      if (!code.working) {
        out.push(write(fit(type.bold, texts.stopped, 8, room), textLeft, line, 8, "bold", RED));
        line += 3.5;
      }
      if (code.destination) {
        for (const part of wrap(type.regular, code.destination, 7, room, 2)) {
          out.push(write(part, textLeft, line, 7, "regular", MUTED));
          line += 3;
        }
      }
    });
    out.push(...footer(page + 2));
    list.push(out.join("\n"));
  }

  // The first page comes last: only now is it known whether a character was missing.
  const first = [write(texts.brand, MARGIN, 24, 11, "bold")];
  let y = 42;
  for (const part of wrap(type.bold, texts.title, 24, WIDTH - MARGIN * 2, 2)) {
    first.push(write(part, MARGIN, y, 24, "bold"));
    y += 10;
  }
  y += 2;
  const valueLeft = MARGIN + 58;
  for (const fact of texts.facts) {
    first.push(rule(y));
    y += 6;
    const labels = wrap(type.regular, fact.label, 10, 54, 2);
    const values = wrap(type.bold, fact.value, 10, WIDTH - MARGIN - valueLeft, 4);
    labels.forEach((part, i) => first.push(write(part, MARGIN, y + i * 4.8, 10, "regular", MUTED)));
    values.forEach((part, i) => first.push(write(part, valueLeft, y + i * 4.8, 10, "bold")));
    y += (Math.max(labels.length, values.length) - 1) * 4.8 + 3;
  }
  first.push(rule(y));
  y += 13;
  first.push(write(texts.promiseTitle, MARGIN, y, 13, "bold"));
  y += 8;
  for (const point of [...texts.promise, ...(type.regular.missing || type.bold.missing ? [texts.missingCharacters] : [])]) {
    for (const part of wrap(type.regular, point, 10, WIDTH - MARGIN * 2, 5)) {
      first.push(write(part, MARGIN, y, 10));
      y += 5;
    }
    y += 2;
  }
  first.push(...footer(1));

  return writePdf([first.join("\n"), ...list], texts.title, type);
}

function drawModules(modules: boolean[][], left: number, top: number): string {
  const unit = CODE_SIDE / (modules.length + QUIET * 2);
  const out = [`${INK} rg`];
  modules.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      const start = x;
      while (x < row.length && row[x]) x++;
      const px = (left + (start + QUIET) * unit) * MM;
      const py = (HEIGHT - top - (y + QUIET + 1) * unit) * MM;
      // A hair of overlap closes the white seams some viewers draw between touching squares.
      out.push(`${n(px)} ${n(py)} ${n((x - start) * unit * MM)} ${n(unit * MM + 0.01)} re`);
    }
  });
  out.push("f");
  return out.join("\n");
}

/** Cuts text to one line, with an ellipsis when something is left out. */
function fit(text: Text, value: string, size: number, room: number): string {
  if (text.measure(value, size) <= room) return value;
  const characters = Array.from(value);
  while (characters.length > 0 && text.measure(`${characters.join("")}…`, size) > room) characters.pop();
  return `${characters.join("").trimEnd()}…`;
}

/** Breaks text into at most `maxLines` lines: between words, or inside a word (long links) when needed. */
function wrap(text: Text, value: string, size: number, room: number, maxLines: number): string[] {
  const lines: string[] = [];
  let rest = value.replace(/\s+/g, " ").trim();
  while (rest && lines.length < maxLines - 1 && text.measure(rest, size) > room) {
    const characters = Array.from(rest);
    let width = 0;
    let count = 0;
    while (count < characters.length && (width += text.measure(characters[count], size)) <= room) count++;
    const line = characters.slice(0, Math.max(1, count)).join("");
    const space = characters[count] === " " ? line.length : line.lastIndexOf(" ");
    const cut = space > 0 ? space : line.length;
    lines.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  if (rest || lines.length === 0) lines.push(fit(text, rest, size, room));
  return lines;
}

function writePdf(pages: string[], title: string, type: Record<Weight, Text>): Uint8Array {
  const parts: Buffer[] = [Buffer.from("%PDF-1.5\n%\u00e2\u00e3\u00cf\u00d3\n", "latin1")];
  let length = parts[0].length;
  const offsets: number[] = [];
  const push = (part: Buffer) => {
    parts.push(part);
    length += part.length;
  };
  /** Objects must be added in number order; returns the number. */
  const add = (body: string, stream?: Uint8Array): number => {
    offsets.push(length);
    push(Buffer.from(`${offsets.length} 0 obj\n${body}\n`, "latin1"));
    if (stream) {
      push(Buffer.from("stream\n", "latin1"));
      push(Buffer.from(stream));
      push(Buffer.from("\nendstream\n", "latin1"));
    }
    push(Buffer.from("endobj\n", "latin1"));
    return offsets.length;
  };
  const addStream = (data: Uint8Array | string, extra = "") => {
    const packed = deflateSync(typeof data === "string" ? Buffer.from(data, "latin1") : data);
    return add(`<< /Length ${packed.length} /Filter /FlateDecode ${extra}>>`, packed);
  };

  const FONT_OBJECTS = 5; // per font: file, descriptor, descendant, ToUnicode, font
  const pagesObject = 2 + FONT_OBJECTS * 2 + 1;
  add(`<< /Type /Catalog /Pages ${pagesObject} 0 R >>`);
  add(`<< /Producer (Lifetime QR Code) /Title <${utf16Hex(`\ufeff${title}`)}> >>`);
  const regular = addFont(type.regular, "LTQRAA+Inter-Regular", 400);
  const bold = addFont(type.bold, "LTQRAB+Inter-SemiBold", 600);
  const pageNumber = (i: number) => pagesObject + 1 + i * 2;
  add(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${pageNumber(i)} 0 R`).join(" ")}] >>`);
  pages.forEach((content, i) => {
    add(
      `<< /Type /Page /Parent ${pagesObject} 0 R /MediaBox [0 0 ${n(WIDTH * MM)} ${n(HEIGHT * MM)}] ` +
        `/Resources << /Font << /R ${regular} 0 R /B ${bold} 0 R >> >> /Contents ${pageNumber(i) + 1} 0 R >>`,
    );
    addStream(content);
  });

  function addFont(text: Text, name: string, weight: number): number {
    const { font } = text;
    const file = addStream(font.data, `/Length1 ${font.data.length} `);
    const descriptor = add(
      `<< /Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [${font.box.join(" ")}] /ItalicAngle 0 ` +
        `/Ascent ${font.ascent} /Descent ${font.descent} /CapHeight 727 /StemV ${weight === 600 ? 120 : 80} /FontFile2 ${file} 0 R >>`,
    );
    const used = [...text.used].sort(([a], [b]) => a - b);
    const widths = used.map(([glyph]) => `${glyph} [${Math.round(font.width(glyph))}]`).join(" ");
    const descendant = add(
      `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> ` +
        `/FontDescriptor ${descriptor} 0 R /CIDToGIDMap /Identity /W [${widths}] >>`,
    );
    const unicode = addStream(toUnicode(used));
    return add(
      `<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${descendant} 0 R] /ToUnicode ${unicode} 0 R >>`,
    );
  }

  const xref = length;
  push(
    Buffer.from(
      `xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n` +
        offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("") +
        `trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R /Info 2 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
      "latin1",
    ),
  );
  return Buffer.concat(parts);
}

const utf16Hex = (text: string) =>
  Array.from({ length: text.length }, (_, i) => text.charCodeAt(i).toString(16).padStart(4, "0")).join("");

/** Lets readers search and copy the text: glyph number back to character. */
function toUnicode(used: [number, number][]): string {
  const rows = used.map(([glyph, codePoint]) => `<${glyph.toString(16).padStart(4, "0")}> <${utf16Hex(String.fromCodePoint(codePoint))}>`);
  const blocks: string[] = [];
  for (let i = 0; i < rows.length; i += 100) {
    const part = rows.slice(i, i + 100);
    blocks.push(`${part.length} beginbfchar\n${part.join("\n")}\nendbfchar`);
  }
  return (
    "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n" +
    "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n" +
    `1 begincodespacerange\n<0000> <ffff>\nendcodespacerange\n${blocks.join("\n")}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`
  );
}
