import { expect, test } from "vitest";
import { bookingDays } from "@/lib/booking";

const week = (closed: number[] = []) => Array.from({ length: 7 }, (_, day) => ({ day, closed: closed.includes(day), opensAt: 690, closesAt: 1500 }));

test("sittings start on the hour, last two hours and end by closing time", () => {
  // Wednesday 30 December 2026, 10:00 in Lahore.
  const days = bookingDays(week(), "Asia/Karachi", new Date("2026-12-30T05:00:00Z"));
  expect(days).toHaveLength(7);
  expect(days[0]).toEqual({ date: "2026-12-30", day: 3, slots: [720, 840, 960, 1080, 1200, 1320] });
  expect(days[2].date).toBe("2027-01-01");
});

test("sittings that already started and closed days are left out", () => {
  const days = bookingDays(week([4]), "Asia/Karachi", new Date("2026-12-30T11:00:00Z"));
  expect(days[0].slots).toEqual([1080, 1200, 1320]);
  expect(days.map((d) => d.date)).not.toContain("2026-12-31");
});

test("the day is the restaurant's day, not the server's", () => {
  // 20:30 UTC is already 01:30 the next day in Lahore.
  expect(bookingDays(week(), "Asia/Karachi", new Date("2026-12-30T20:30:00Z"))[0].date).toBe("2026-12-31");
});
