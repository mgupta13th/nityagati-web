// Business dates: the API's `YYYY-MM-DD` calendar dates (API Arch §31).
//
// A business date is a calendar day in India, not an instant. These helpers
// never pass one through `new Date("YYYY-MM-DD")`, which would read it as
// midnight UTC and can shift the day in other time zones.

const BUSINESS_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** True for a real calendar date written `YYYY-MM-DD`. */
export function isBusinessDate(value: string): boolean {
  const match = BUSINESS_DATE.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Today's date in India (Asia/Kolkata), as `YYYY-MM-DD`, whatever the browser's time zone. */
export function todayInIndia(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** "2026-12-25" -> "25 Dec 2026". Throws TypeError for anything that is not a business date. */
export function formatBusinessDate(value: string): string {
  if (!isBusinessDate(value)) throw new TypeError(`Not a business date: "${value}"`);
  const [year, month, day] = value.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}
