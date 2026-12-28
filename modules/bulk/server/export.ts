import "server-only";
import pageMessages from "@/messages/page";
import { inflateSync } from "node:zlib";
import { listCodesForOwner, listCodesInBatch, shortLinkPartsFor, type Code } from "@/modules/codes/server";
import { createMatrix, DEFAULT_COLORS, matrixToSvg, QUIET_ZONE, type QrMatrix } from "@/modules/qr-render";
import { codeFileName, exportCsv } from "../domain/export.ts";
import { readFont, type Font } from "../domain/font.ts";
import { codePng } from "../domain/png.ts";
import { buildReport, type ReportCode, type ReportTexts } from "../domain/report.ts";
import { zipParts, type ZipEntry } from "../domain/zip.ts";
import { INTER_REGULAR, INTER_SEMIBOLD } from "./report-fonts.ts";

/** One code with everything the files need. */
interface ExportItem {
  code: Code;
  position: number;
  link: string;
  matrix: QrMatrix;
}

/** What the report's texts are written from. */
export interface ReportSummary {
  total: number;
  working: number;
  madeAt: string;
  shortLinkHost: string;
}

/** Writes the report's texts in the reader's language, once the codes are known. */
export type ReportWriter = (summary: ReportSummary) => ReportTexts;

/**
 * A ZIP with a print-ready SVG and PNG per code, codes.csv saying which file is which and, with
 * `report`, a PDF for the customer. `batchId` = one bulk create; null = every code on the account.
 * Null result: nothing to export. The pieces are made while they are sent: 1,000 codes are more than
 * the 4.5 MB a Vercel function may answer in one go.
 */
export async function codesZip(
  ownerId: string,
  batchId: string | null,
  siteOrigin: string,
  report: ReportWriter | null,
  pageKind = pageMessages.en.kind,
): Promise<Generator<Uint8Array, void> | null> {
  const codes = batchId ? await listCodesInBatch(ownerId, batchId) : (await listCodesForOwner(ownerId)).reverse();
  if (codes.length === 0) return null;
  return zipParts(zipEntries(codes, siteOrigin, report, pageKind));
}

/** The PDF report alone, for one bulk create. */
export async function batchReport(ownerId: string, batchId: string, siteOrigin: string, report: ReportWriter, pageKind = pageMessages.en.kind): Promise<Uint8Array | null> {
  const codes = await listCodesInBatch(ownerId, batchId);
  return codes.length === 0 ? null : reportPdf(codes.map((code, i) => exportItem(code, i, siteOrigin)), report, pageKind);
}

function exportItem(code: Code, index: number, siteOrigin: string): ExportItem {
  const { link, qrText } = shortLinkPartsFor(siteOrigin, code);
  // Level Q like the dashboard picture (ADR 0004): the same printed code everywhere.
  return { code, position: index + 1, link, matrix: createMatrix(qrText, "Q") };
}

function* zipEntries(codes: Code[], siteOrigin: string, report: ReportWriter | null, pageKind: string): Generator<ZipEntry, void> {
  const encoder = new TextEncoder();
  const items: ExportItem[] = [];
  const rows = [];
  for (const [index, code] of codes.entries()) {
    const item = exportItem(code, index, siteOrigin);
    const name = codeFileName(item.position, code.slug, codes.length);
    const svg = `svg/${name}.svg`;
    const png = `png/${name}.png`;
    yield { name: svg, data: encoder.encode(matrixToSvg(item.matrix, DEFAULT_COLORS)) };
    yield { name: png, data: codePng(item.matrix.modules, QUIET_ZONE, DEFAULT_COLORS.foreground, DEFAULT_COLORS.background) };
    rows.push({ position: item.position, name: code.contentType === "page" ? code.name ?? code.slug : code.name, shortLink: item.link, destination: code.contentType === "page" ? pageKind : code.destination, svg, png });
    if (report) items.push(item);
  }
  yield { name: "codes.csv", data: encoder.encode(exportCsv(rows)) };
  if (report) yield { name: "report.pdf", data: reportPdf(items, report, pageKind) };
}

const isWorking = (code: Code) => code.status === "active" || code.status === "archived";

function reportPdf(items: ExportItem[], report: ReportWriter, pageKind: string): Uint8Array {
  const texts = report({
    total: items.length,
    working: items.filter((item) => isWorking(item.code)).length,
    madeAt: items[0].code.createdAt,
    shortLinkHost: new URL(items[0].link).host,
  });
  const rows = items.map(
    ({ code, position, link, matrix }): ReportCode => ({
      position,
      name: code.contentType === "page" ? code.name ?? code.slug : code.name,
      shortLink: link,
      destination: code.contentType === "page" ? pageKind : code.contentType === "url" ? code.destination : null,
      working: isWorking(code),
      modules: matrix.modules,
    }),
  );
  return buildReport(texts, rows, reportFonts());
}

let fonts: { regular: Font; bold: Font } | null = null;
function reportFonts() {
  const load = (packed: string) => readFont(new Uint8Array(inflateSync(Buffer.from(packed, "base64"))));
  return (fonts ??= { regular: load(INTER_REGULAR), bold: load(INTER_SEMIBOLD) });
}
