/**
 * Fills {name} placeholders in a message. Temporary: replace with `format` from
 * @/modules/i18n once that module lands.
 */
export function format(message: string, values: Record<string, string | number>): string {
  return message.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
