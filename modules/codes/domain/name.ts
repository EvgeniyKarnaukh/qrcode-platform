export const NAME_MAX_LENGTH = 120;

/** A label the owner sees in the dashboard, e.g. "Table cards, Dublin". Optional. */
export function normalizeName(value: string): string | null {
  const name = value.trim().replace(/\s+/g, " ").slice(0, NAME_MAX_LENGTH);
  return name || null;
}
