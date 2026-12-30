import { localNow, type Hours } from "./hours";

export const counterSeats = 8;
export const sitting = 120;
const daysAhead = 7;

export type BookingDay = { date: string; day: number; slots: number[] };

/** The coming days with the sittings that can still be booked, in the restaurant's own time. */
export function bookingDays(hours: Hours, timeZone: string, now = new Date()): BookingDay[] {
  const { day, minutes } = localNow(timeZone, now);
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now).split("-").map(Number);
  return Array.from({ length: daysAhead }, (_, ahead) => {
    const weekday = (day + ahead) % 7;
    const open = hours.find((h) => h.day === weekday && !h.closed);
    const slots: number[] = [];
    if (open) for (let at = Math.ceil(open.opensAt / 60) * 60; at + sitting <= open.closesAt && at < 1440; at += sitting) if (ahead > 0 || at > minutes) slots.push(at);
    return { date: new Date(Date.UTC(y, m - 1, d + ahead)).toISOString().slice(0, 10), day: weekday, slots };
  }).filter((d) => d.slots.length);
}

export const seatKey = (date: string, minutes: number, seat: number) => `${date}/${minutes}/${seat}`;
