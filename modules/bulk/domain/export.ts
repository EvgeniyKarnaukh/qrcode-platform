/** The spreadsheet that comes with a ZIP of codes: which file is which code. */

export interface ExportRow {
  position: number;
  name: string | null;
  shortLink: string;
  destination: string | null;
  /** Paths inside the ZIP. */
  svg: string;
  png: string;
}

/** Excel and Sheets run cells that start with these as formulas; a leading ' keeps them text. */
function safeCell(value: string): string {
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function exportCsv(rows: ExportRow[]): string {
  const lines = [["number", "name", "short_link", "opens", "svg", "png"].join(",")];
  for (const r of rows) {
    lines.push([String(r.position), r.name ?? "", r.shortLink, r.destination ?? "", r.svg, r.png].map(safeCell).join(","));
  }
  // BOM so Excel opens UTF-8 names correctly.
  return `﻿${lines.join("\r\n")}\r\n`;
}

/** File name (without the ending) for one code in the ZIP: keeps the list order and stays readable. */
export function codeFileName(position: number, slug: string, total: number): string {
  const width = Math.max(2, String(total).length);
  return `${String(position).padStart(width, "0")}-${slug}`;
}
