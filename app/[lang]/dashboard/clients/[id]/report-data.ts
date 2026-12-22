/** The report contains only the code's public short link, name and aggregate count. */
export type ClientReportRow = { name: string; shortLink: string; scans: number };

// Prevent spreadsheet formula execution even when a user-controlled name begins with whitespace.
function cell(value: string) {
  const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(value) ? `'${value}` : value;
  return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function clientReportCsv(rows: readonly ClientReportRow[]): string {
  return "\uFEFF" + ["code,short_link,scans_30_days", ...rows.map(row =>
    [row.name, row.shortLink, String(row.scans)].map(cell).join(","))].join("\r\n") + "\r\n";
}
