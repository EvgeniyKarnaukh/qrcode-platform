/**
 * Fills {name} placeholders in a message. Stand-in until modules/i18n lands with format();
 * then swap the import, the call shape stays the same.
 */
export function format(message: string, values: Record<string, string | number>): string {
  return message.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
