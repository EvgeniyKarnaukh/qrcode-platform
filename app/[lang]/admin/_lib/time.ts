import en from "../../../../messages/admin/en.ts";

const tz = "Europe/Dublin";
const day = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const year = (date: Date) => new Intl.DateTimeFormat("en", { timeZone: tz, year: "numeric" }).format(date);

/** Compare civil dates, not elapsed hours (the Dublin day can be 23 or 25 hours). */
export function formatWhen(iso: string | null, now: Date = new Date(), labels = en.panel): string {
  if (!iso) return "—";
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  const today = day(now);
  const tomorrow = new Date(today + "T12:00:00Z");
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  if (day(date) === today) return labels.today.replace("{time}", time);
  if (day(date) === day(tomorrow)) return labels.tomorrow.replace("{time}", time);
  const label = new Intl.DateTimeFormat("en-GB", { timeZone: tz, day: "numeric", month: "short", ...(year(date) !== year(now) ? { year: "numeric" } : {}) }).format(date);
  return label + ", " + time;
}
