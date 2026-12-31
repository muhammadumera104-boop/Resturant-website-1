import "server-only";
import { db } from "./db";
import { dateOnly, money } from "./format";

/** Codes the owner has marked public and that work today. */
export async function publicOffers(currency: string, timezone: string) {
  const now = new Date();
  const rows = await db.discount.findMany({
    where: { active: true, isPublic: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gt: now } }] }] },
    orderBy: { createdAt: "asc" },
  });
  return rows.filter((d) => d.usageLimit === null || d.usedCount < d.usageLimit).map((d) => ({
    code: d.code, title: d.title, description: d.description,
    terms: [
      Number(d.minSubtotal) > 0 && `On orders of ${money(Number(d.minSubtotal), currency)} or more`,
      d.maxDiscount && `Up to ${money(Number(d.maxDiscount), currency)} off`,
      d.perCustomerLimit && `${d.perCustomerLimit === 1 ? "Once" : `${d.perCustomerLimit} times`} per customer`,
      d.endsAt && `Until ${dateOnly(d.endsAt, timezone)}`,
    ].filter((t): t is string => Boolean(t)),
  }));
}

export const publishedReviews = (take: number) =>
  db.feedback.findMany({ where: { published: true, isSample: false }, orderBy: { createdAt: "desc" }, take, select: { id: true, name: true, rating: true, comment: true } });
