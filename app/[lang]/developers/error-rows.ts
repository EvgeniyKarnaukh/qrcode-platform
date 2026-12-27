/** Sort the authoritative API error definitions for the documentation table. */
export function errorRows(errors: Readonly<Record<string, { status: number }>>) {
  return Object.entries(errors).map(([code, { status }]) => ({ code, status })).sort((a, b) => a.status - b.status);
}
