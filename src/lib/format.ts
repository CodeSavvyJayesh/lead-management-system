import { APP_TIME_ZONE } from "./constants";

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: APP_TIME_ZONE,
});

/** "6 Dec 2026" from an ISO timestamp. */
export function formatDate(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

/** "6 Dec 2026" from a plain YYYY-MM-DD date (no time-zone shift). */
export function formatPlainDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Today's date (YYYY-MM-DD) in the app's time zone, optionally shifted by N days. */
export function todayYmd(offsetDays = 0): string {
  const base = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(new Date());
  if (offsetDays === 0) return base;
  const [y, m, d] = base.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + offsetDays)).toISOString().slice(0, 10);
}

/** Days from today until a YYYY-MM-DD date; negative when overdue. */
export function daysFromToday(ymd: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(ymd) - toUtc(todayYmd())) / 86_400_000);
}
