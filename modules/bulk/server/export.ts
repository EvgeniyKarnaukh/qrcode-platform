import "server-only";
import { listCodesForOwner, listCodesInBatch, shortLinkPartsFor, type Code } from "@/modules/codes/server";
import { createMatrix, DEFAULT_COLORS, matrixToSvg } from "@/modules/qr-render";
import { exportCsv, svgFileName } from "../domain/export.ts";
import { createZip, type ZipEntry } from "../domain/zip.ts";

/**
 * A ZIP with one print-ready SVG per code plus codes.csv saying which file is which.
 * `batchId` = one bulk create; null = every code on the account. Null result: nothing to export.
 */
export async function buildCodesZip(ownerId: string, batchId: string | null, siteOrigin: string): Promise<Uint8Array | null> {
  const codes: Code[] = batchId
    ? await listCodesInBatch(ownerId, batchId)
    : (await listCodesForOwner(ownerId)).reverse();
  if (codes.length === 0) return null;

  const encoder = new TextEncoder();
  const entries: ZipEntry[] = [];
  const rows = codes.map((code, index) => {
    const position = index + 1;
    const { link, qrText } = shortLinkPartsFor(siteOrigin, code.slug);
    const file = svgFileName(position, code.slug, codes.length);
    // Level Q like the dashboard picture (ADR 0004): the same printed code everywhere.
    entries.push({ name: file, data: encoder.encode(matrixToSvg(createMatrix(qrText, "Q"), DEFAULT_COLORS)) });
    return { position, name: code.name, shortLink: link, destination: code.destination, file };
  });
  entries.push({ name: "codes.csv", data: encoder.encode(exportCsv(rows)) });
  return createZip(entries);
}
