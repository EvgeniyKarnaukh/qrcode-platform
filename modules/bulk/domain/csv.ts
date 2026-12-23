/**
 * Reads a list of codes to make: one link per line, or a CSV / spreadsheet export
 * with a link column and an optional name column. Excel in Europe saves with `;`,
 * Google Sheets with `,`, copy-paste from a sheet gives tabs: all three work.
 */

export const MAX_ROWS_PER_IMPORT = 1000;

export interface ListRow {
  /** Line in the file where the row starts, 1-based, for error messages. */
  line: number;
  destination: string;
  name: string;
}

export type ListIssue = "empty" | "too-many-rows" | "no-link-column";

export interface ParsedList {
  rows: ListRow[];
  issue: ListIssue | null;
}

const LINK_HEADERS = new Set(["url", "link", "links", "destination", "target", "website", "address", "redirect", "redirect url", "target url", "qr link"]);
const NAME_HEADERS = new Set(["name", "label", "title", "description", "note", "notes"]);

export function parseCodeList(text: string, maxRows = MAX_ROWS_PER_IMPORT): ParsedList {
  const records = splitRecords(text.replace(/^﻿/, ""));
  const nonEmpty = records.filter((r) => r.cells.some((c) => c.trim() !== ""));
  if (nonEmpty.length === 0) return { rows: [], issue: "empty" };

  let linkCol = -1;
  let nameCol = -1;
  let body = nonEmpty;
  const header = nonEmpty[0].cells.map((c) => c.trim().toLowerCase());
  const headerLink = header.findIndex((c) => LINK_HEADERS.has(c));
  const headerName = header.findIndex((c) => NAME_HEADERS.has(c));
  if (headerLink >= 0) {
    linkCol = headerLink;
    nameCol = headerName;
    body = nonEmpty.slice(1);
  } else if (headerName >= 0 && !header.some(looksLikeLink)) {
    return { rows: [], issue: "no-link-column" };
  }

  if (body.length === 0) return { rows: [], issue: "empty" };
  if (body.length > maxRows) return { rows: [], issue: "too-many-rows" };

  const rows = body.map((record): ListRow => {
    const cells = joinMapLinks(record.cells.map((c) => c.trim()));
    if (linkCol >= 0) {
      return { line: record.line, destination: cells[linkCol] ?? "", name: nameCol >= 0 ? (cells[nameCol] ?? "") : "" };
    }
    // No header: the cell that looks like a link is the link, the first other filled cell is the name.
    const filled = cells.filter((c) => c !== "");
    if (filled.length <= 1) return { line: record.line, destination: filled[0] ?? "", name: "" };
    const link = filled.findIndex(looksLikeLink);
    const at = link >= 0 ? link : 0;
    return { line: record.line, destination: filled[at], name: filled.find((_, i) => i !== at) ?? "" };
  });
  return { rows, issue: null };
}

/** A cell that is probably a web address rather than a label. */
export function looksLikeLink(cell: string): boolean {
  const value = cell.trim();
  if (/^https?:\/\//i.test(value)) return true;
  return !/\s/.test(value) && /^[^@\s]+\.[a-z]{2,63}(?:[/:?#].*)?$/i.test(value);
}

interface CsvRecord {
  line: number;
  cells: string[];
}

/**
 * A map link has commas inside (…/@53.34,-6.26,15z). In a comma list it arrives in pieces, and the
 * first piece alone would open the wrong place, so the coordinates are put back.
 */
function joinMapLinks(cells: string[]): string[] {
  const at = cells.findIndex((c) => /^https?:\/\/\S*[@=]-?\d+\.\d+$/i.test(c));
  if (at < 0 || !/^-?\d+\.\d+([&/?#]\S*)?$/.test(cells[at + 1] ?? "")) return cells;
  let end = at + 2;
  while (end < cells.length && /^\d+(\.\d+)?[a-z]\S*$/i.test(cells[end])) end++;
  return [...cells.slice(0, at), cells.slice(at, end).join(","), ...cells.slice(end)];
}

/** RFC 4180 style split with quotes; the delimiter is guessed from the first line that has one. */
function splitRecords(text: string): CsvRecord[] {
  const delimiter = guessDelimiter(text);
  const records: CsvRecord[] = [];
  let cells: string[] = [];
  let cell = "";
  let quoted = false;
  let line = 1;
  let recordLine = 1;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        if (ch === "\n") line++;
        cell += ch;
      }
      continue;
    }
    if (ch === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (delimiter && ch === delimiter) {
      cells.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      cells.push(cell);
      records.push({ line: recordLine, cells });
      cells = [];
      cell = "";
      line++;
      recordLine = line;
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || cells.length > 0) {
    cells.push(cell);
    records.push({ line: recordLine, cells });
  }
  return records;
}

function guessDelimiter(text: string): string | null {
  // Not only the first line: a list may start with a bare link and have names further down.
  for (const line of text.split(/\r?\n/)) {
    const unquoted = line.replace(/"[^"]*"/g, "");
    const counts = (["\t", ";", ","] as const).map((d) => [d, unquoted.split(d).length - 1] as const);
    const [best, count] = counts.reduce((a, b) => (b[1] > a[1] ? b : a));
    if (count > 0) return best;
  }
  return null;
}
