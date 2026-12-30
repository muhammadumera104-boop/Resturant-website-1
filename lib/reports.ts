import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "./db";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const valid = (v: string | null | undefined): v is string => Boolean(v && DAY.test(v) && !Number.isNaN(Date.parse(v)));
export const today = (timeZone: string, at = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
export const shiftDay = (day: string, by: number) => new Date(Date.parse(day) + by * 86_400_000).toISOString().slice(0, 10);

/** Midnight of a calendar day in the restaurant's timezone, as a UTC instant. */
export function startOfDay(day: string, timeZone: string) {
  const guess = Date.parse(`${day}T00:00:00Z`);
  const offset = (at: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(at).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - at;
  };
  // The second pass is for days when the clocks change.
  return new Date(guess - offset(guess - offset(guess)));
}

/** From and to are calendar days, both included. Defaults to the last 30 days, at most 2 years. */
export function dayRange(fromInput: string | null | undefined, toInput: string | null | undefined, timeZone: string) {
  const to = valid(toInput) ? toInput : today(timeZone);
  let from = valid(fromInput) ? fromInput : shiftDay(to, -29);
  if (from > to) from = to;
  if (from < shiftDay(to, -730)) from = shiftDay(to, -730);
  return { from, to, start: startOfDay(from, timeZone), end: startOfDay(shiftDay(to, 1), timeZone), days: Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1 };
}
export type Range = ReturnType<typeof dayRange>;

const n = (v: unknown) => Number(v ?? 0);
/** Sales = every order that was not cancelled. Nights that run past midnight count on the day the order was placed. */
export async function salesReport(range: Range, timeZone: string) {
  const { start, end } = range;
  const placed = Prisma.sql`o."createdAt" >= ${start} AND o."createdAt" < ${end}`;
  const sold = Prisma.sql`${placed} AND o."status" <> 'CANCELLED'`;
  const local = Prisma.sql`(o."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone})`;
  const [totals, cancelled, byDay, byHour, byType, byCategory, byProduct, byDiscount, byPayment, expenses, demo] = await Promise.all([
    db.$queryRaw<Record<string, unknown>[]>`SELECT COUNT(*) AS orders, SUM(o."total") AS revenue, SUM(o."discountTotal") AS discounts, SUM(o."taxTotal") AS tax, SUM(o."deliveryFee") AS delivery, COUNT(DISTINCT o."customerId") AS customers FROM "Order" o WHERE ${sold}`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT COUNT(*) AS orders FROM "Order" o WHERE ${placed} AND o."status" = 'CANCELLED'`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT to_char(${local}, 'YYYY-MM-DD') AS day, COUNT(*) AS orders, SUM(o."total") AS revenue FROM "Order" o WHERE ${sold} GROUP BY 1 ORDER BY 1`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT EXTRACT(HOUR FROM ${local})::int AS hour, COUNT(*) AS orders FROM "Order" o WHERE ${sold} GROUP BY 1 ORDER BY 1`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT o."type"::text AS name, COUNT(*) AS orders, SUM(o."total") AS revenue FROM "Order" o WHERE ${sold} GROUP BY 1 ORDER BY 3 DESC`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT i."categoryName" AS name, SUM(i."quantity") AS orders, SUM(i."lineTotal") AS revenue FROM "OrderItem" i JOIN "Order" o ON o."id" = i."orderId" WHERE ${sold} GROUP BY 1 ORDER BY 3 DESC`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT i."productName" AS name, SUM(i."quantity") AS orders, SUM(i."lineTotal") AS revenue FROM "OrderItem" i JOIN "Order" o ON o."id" = i."orderId" WHERE ${sold} GROUP BY 1 ORDER BY 3 DESC LIMIT 15`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT o."discountLabel" AS name, COUNT(*) AS orders, SUM(o."discountTotal") AS revenue FROM "Order" o WHERE ${sold} AND o."discountTotal" > 0 GROUP BY 1 ORDER BY 3 DESC`,
    db.$queryRaw<Record<string, unknown>[]>`SELECT p."method"::text AS name, COUNT(*) AS orders, SUM(p."amount") AS revenue FROM "Payment" p JOIN "Order" o ON o."id" = p."orderId" WHERE ${sold} AND p."status" = 'PAID' GROUP BY 1 ORDER BY 3 DESC`,
    db.expense.groupBy({ by: ["category"], where: { spentOn: { gte: new Date(range.from), lte: new Date(range.to) } }, _sum: { amount: true } }),
    db.order.count({ where: { createdAt: { gte: start, lt: end }, isDemo: true } }),
  ]);
  const rows = (list: Record<string, unknown>[]) => list.map((r) => ({ name: String(r.name ?? "Other"), orders: n(r.orders), revenue: n(r.revenue) }));
  const t = totals[0];
  const days = new Map(byDay.map((d) => [String(d.day), d]));
  const hours = new Map(byHour.map((h) => [n(h.hour), n(h.orders)]));
  const orders = n(t.orders);
  const revenue = n(t.revenue);
  return {
    orders, revenue, average: orders ? revenue / orders : 0, discounts: n(t.discounts), tax: n(t.tax), delivery: n(t.delivery), customers: n(t.customers), cancelled: n(cancelled[0].orders), hasDemo: demo > 0,
    byDay: Array.from({ length: range.days }, (_, i) => { const day = shiftDay(range.from, i); const d = days.get(day); return { day, orders: n(d?.orders), revenue: n(d?.revenue) }; }),
    byHour: Array.from({ length: 24 }, (_, hour) => ({ hour, orders: hours.get(hour) ?? 0 })),
    byType: rows(byType), byCategory: rows(byCategory), byProduct: rows(byProduct), byDiscount: rows(byDiscount), byPayment: rows(byPayment),
    expenses: expenses.map((e) => ({ name: e.category, amount: n(e._sum.amount) })).sort((a, b) => b.amount - a.amount), expenseTotal: expenses.reduce((sum, e) => sum + n(e._sum.amount), 0),
  };
}
export type SalesReport = Awaited<ReturnType<typeof salesReport>>;
