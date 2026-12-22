/**
 * Everything a customer can take with them (codex rule 5: "your codes belong to you").
 * Pure: the server part collects the rows, this file shapes the files.
 */

export const EXPORT_FORMAT = "lifetimeqrcode.export";
export const EXPORT_VERSION = 1;

export interface ExportCode {
  slug: string;
  shortLink: string;
  name: string | null;
  contentType: string;
  destination: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  folder: string | null;
  tags: string[];
}

export interface ExportOrder {
  id: string;
  product: string;
  quantity: number;
  status: string;
  amountTotal: number | null;
  currency: string | null;
  createdAt: string;
  paidAt: string | null;
}

export interface AccountExport {
  format: typeof EXPORT_FORMAT;
  version: typeof EXPORT_VERSION;
  exportedAt: string;
  account: { email: string };
  codes: ExportCode[];
  orders: ExportOrder[];
}

export function buildAccountExport(input: {
  email: string;
  codes: ExportCode[];
  orders: ExportOrder[];
  now: Date;
}): AccountExport {
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: input.now.toISOString(),
    account: { email: input.email },
    codes: input.codes,
    orders: input.orders,
  };
}

export function exportJson(data: AccountExport): string {
  return `${JSON.stringify(data, null, 2)}\n`;
}

/** Excel and Sheets run cells that start with these as formulas; a leading ' keeps them text. */
export function csvCell(value: string): string {
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const CODE_COLUMNS = [
  "short_link",
  "slug",
  "name",
  "type",
  "opens",
  "status",
  "created_at",
  "updated_at",
  "paid_at",
  "folder",
  "tags",
] as const;

/** One row per code. Column names are stable English keys, so scripts keep working in every language. */
export function codesCsv(codes: ExportCode[]): string {
  const lines = [CODE_COLUMNS.join(",")];
  for (const c of codes) {
    const cells = [
      c.shortLink,
      c.slug,
      c.name ?? "",
      c.contentType,
      c.destination ?? "",
      c.status,
      c.createdAt,
      c.updatedAt,
      c.paidAt ?? "",
      c.folder ?? "",
      JSON.stringify(c.tags),
    ];
    lines.push(cells.map(csvCell).join(","));
  }
  // BOM so Excel opens UTF-8 names correctly.
  return `﻿${lines.join("\r\n")}\r\n`;
}

export type ExportFormat = "csv" | "json";

export function parseExportFormat(value: string | null): ExportFormat | null {
  return value === "csv" || value === "json" ? value : null;
}

/** Download name, e.g. lifetimeqrcode-export-2026-11-29.json */
export function exportFileName(format: ExportFormat, now: Date): string {
  return `lifetimeqrcode-export-${now.toISOString().slice(0, 10)}.${format}`;
}

export interface ExportScan {
  code: string;
  shortLink: string;
  day: string;
  scans: number;
}

/** Omit the scans property altogether for a free export, preserving the existing bytes. */
export function withScanHistory(data: AccountExport, scans?: ExportScan[]): AccountExport & { scans?: ExportScan[] } {
  return scans === undefined ? data : { ...data, scans };
}

export function scansCsv(scans: readonly ExportScan[]): string {
  return "\uFEFFcode,short_link,day,scans\r\n" + scans.map(s =>
    [s.code, s.shortLink, s.day, String(s.scans)].map(csvCell).join(",") + "\r\n").join("");
}
