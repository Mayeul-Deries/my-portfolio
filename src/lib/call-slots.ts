// Bookable slots of the "20-minute call" request. Shared by the form and the server action: keep it free of imports.
// Days are "YYYY-MM-DD" strings handled at UTC midnight, so no time zone or DST can shift them.

// Every 30 minutes from 09:00 to 17:30.
export const TIMES = Array.from({ length: 18 }, (_, i) => `${String(9 + (i >> 1)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

// shortcut: fixed-date French holidays only; Easter-based ones are not handled because every request is confirmed by hand.
const HOLIDAYS = ["01-01", "05-01", "05-08", "07-14", "08-15", "11-01", "11-11", "12-25"];
const DAY = 86_400_000;

const parisFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
export const parisDate = (now: Date) => parisFormat.format(now);

const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const isOpen = (time: number) => new Date(time).getUTCDay() % 6 !== 0 && !HOLIDAYS.includes(iso(time).slice(5));

// Bookable from tomorrow to 60 days ahead.
const range = (now: Date) => {
  const today = Date.parse(parisDate(now));
  return { first: today + DAY, last: today + 60 * DAY };
};
const mondayOf = (time: number) => time - ((new Date(time).getUTCDay() + 6) % 7) * DAY;

/**
 * Five Monday-to-Friday weeks covering a month (no month needs more), with the neighbouring days that complete them.
 * Offset 0 is the month where the week of the first bookable day ends, so no bookable day comes before it.
 */
export function callMonth(now: Date, offset: number) {
  const { first, last } = range(now);
  let open = first;
  while (!isOpen(open)) open += DAY;
  const friday = new Date(mondayOf(open) + 4 * DAY);
  const start = Date.UTC(friday.getUTCFullYear(), friday.getUTCMonth() + offset, 1);
  // A month starting on a weekend begins on the next Monday.
  const monday = mondayOf(new Date(start).getUTCDay() % 6 ? start : start + 2 * DAY);
  const days = Array.from({ length: 25 }, (_, i) => {
    const time = monday + (Math.floor(i / 5) * 7 + (i % 5)) * DAY;
    return { date: iso(time), bookable: time >= first && time <= last && isOpen(time) };
  });
  return { month: iso(start), days, hasNext: last >= monday + 35 * DAY };
}

export function isBookable(day: string, time: string, now: Date) {
  const { first, last } = range(now);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(day) : NaN;
  // The round trip refuses dates like 30 February.
  return TIMES.includes(time) && date >= first && date <= last && iso(date) === day && isOpen(date);
}

/** "mardi 6 janvier à 14:30" / "Tuesday 6 January at 14:30", with the year on demand. */
export function formatSlot(day: string, time: string, locale: "fr" | "en", withYear = false) {
  const parts = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: withYear ? "numeric" : undefined,
  }).formatToParts(new Date(day));
  // Joined by hand: some ICU versions put a comma after the weekday.
  const date = parts.filter((p) => p.type !== "literal");
  const order = ["weekday", "day", "month", "year"];
  date.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  return `${date.map((p) => p.value).join(" ")} ${locale === "fr" ? "à" : "at"} ${time}`;
}
