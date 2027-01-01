import { describe, expect, it } from "vitest";
import { callMonth, formatSlot, isBookable, TIMES } from "./call-slots";

const open = (now: string, offset = 0) =>
  callMonth(new Date(now), offset)
    .days.filter((d) => d.bookable)
    .map((d) => d.date);

describe("callMonth", () => {
  it("shows five full weeks around the month, bookable from tomorrow", () => {
    const { month, days, hasNext } = callMonth(new Date("2026-03-04T10:00:00Z"), 0); // Wednesday
    expect([month, days.length, hasNext]).toEqual(["2026-03-01", 25, true]);
    // 1 March 2026 is a Sunday: the grid starts on Monday 2.
    expect(days[0]).toEqual({ date: "2026-03-02", bookable: false });
    expect(days[24].date).toBe("2026-04-03");
    expect(open("2026-03-04T10:00:00Z")[0]).toBe("2026-03-05");
  });

  it("opens on the next month when the week of the first bookable day ends there", () => {
    const { month, days } = callMonth(new Date("2026-12-30T10:00:00Z"), 0);
    expect([month, days[0].date]).toEqual(["2027-01-01", "2026-12-28"]);
    expect(open("2026-12-30T10:00:00Z").slice(0, 2)).toEqual(["2026-12-31", "2027-01-04"]);
  });

  it("stops 60 days ahead, without a next month that has nothing to offer", () => {
    // 60 days ahead is Sunday 3 May, and Friday 1 May is a holiday.
    expect(open("2026-03-04T10:00:00Z", 1).at(-1)).toBe("2026-04-30");
    expect(callMonth(new Date("2026-03-04T10:00:00Z"), 1).hasNext).toBe(false);
  });

  it("never hides a bookable day, whatever today is", () => {
    for (let t = Date.UTC(2026, 0, 1, 12); t < Date.UTC(2028, 0, 1); t += 86_400_000) {
      const now = new Date(t);
      const seen = new Set<string>();
      for (let offset = 0, more = true; more; offset++) {
        const page = callMonth(now, offset);
        for (const d of page.days) if (d.bookable) seen.add(d.date);
        more = page.hasNext;
      }
      for (let d = 0; d <= 62; d++) {
        const day = new Date(t + d * 86_400_000).toISOString().slice(0, 10);
        expect(seen.has(day), `${day} seen from ${now.toISOString()}`).toBe(isBookable(day, "09:00", now));
      }
    }
  });

  it("uses the Paris date around midnight, in winter and across the DST change", () => {
    expect(open("2026-03-03T22:59:00Z")[0]).toBe("2026-03-04"); // 23:59 Tuesday in Paris
    expect(open("2026-03-03T23:00:00Z")[0]).toBe("2026-03-05"); // 00:00 Wednesday
    // DST started on Sunday 29 March 2026: Paris is then UTC+2.
    expect(open("2026-03-31T21:59:00Z")[0]).toBe("2026-04-01");
    expect(open("2026-03-31T22:00:00Z")[0]).toBe("2026-04-02");
  });
});

it("refuses anything that cannot be booked", () => {
  const now = new Date("2026-03-04T10:00:00Z");
  expect(isBookable("2026-03-05", "09:00", now)).toBe(true);
  expect(isBookable("2026-04-30", "17:30", now)).toBe(true);
  // Today, a Saturday, a holiday, too far, malformed, impossible.
  for (const day of ["2026-03-04", "2026-03-07", "2026-05-01", "2026-05-04", "2026-3-5", "", "nope", "2026-02-30", "2026-13-45"])
    expect(isBookable(day, "09:00", now)).toBe(false);
  for (const time of ["08:30", "12:15", "18:00", "9:00", ""]) expect(isBookable("2026-03-05", time, now)).toBe(false);
  expect([TIMES.length, TIMES[0], TIMES[7], TIMES.at(-1)]).toEqual([18, "09:00", "12:30", "17:30"]);
});

it("writes the slot in the visitor's language", () => {
  expect(formatSlot("2027-01-05", "14:30", "fr")).toBe("mardi 5 janvier à 14:30");
  expect(formatSlot("2027-01-05", "14:30", "en")).toBe("Tuesday 5 January at 14:30");
  expect(formatSlot("2027-01-05", "14:30", "fr", true)).toBe("mardi 5 janvier 2027 à 14:30");
});
