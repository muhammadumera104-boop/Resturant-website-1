// Sample sales for trying out the dashboards. Every row is marked isDemo, and running this again replaces them.
// "npm run db:demo -- clear" only removes them.
import { randomUUID } from "node:crypto";
import type { OrderSource, OrderType } from "../generated/prisma/client";

process.loadEnvFile();
const DAYS = 45, TZ_HOURS = 5; // Lahore is always UTC+5

// A fixed random sequence, so the charts look the same after every run.
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
const weighted = (weights: number[]) => {
  let left = random() * weights.reduce((a, b) => a + b, 0);
  return Math.max(0, weights.findIndex((w) => (left -= w) < 0));
};
// Orders per hour of the day: breakfast, lunch, evening chai, and a long dinner.
const HOURS = [2, 0, 0, 0, 0, 0, 0, 0, 3, 5, 4, 3, 5, 8, 7, 4, 4, 6, 6, 8, 12, 13, 10, 6];
const FAVOURITES: Record<string, number> = { "chicken-karahi": 9, "chicken-biryani": 9, "doodh-patti": 10, "halwa-puri": 6, "smash-burger": 7, "tikka-pizza": 6, "mango-lassi": 6, scoops: 5, "masala-fries": 5, "beef-nihari": 5 };

async function main() {
  const { db } = await import("../lib/db");
  const { loadProducts } = await import("../lib/menu");
  const { loadSettings, loadZones } = await import("../lib/settings");
  const { defaultSelection, orderTotals, priceLine } = await import("../lib/pricing");

  await db.order.deleteMany({ where: { isDemo: true } });
  await db.expense.deleteMany({ where: { isDemo: true } });
  if (process.argv[2] === "clear") return console.log("Demo sales removed.");

  const [products, settings, zones] = await Promise.all([loadProducts(), loadSettings(), loadZones()]);
  const weights = products.map((p) => FAVOURITES[p.slug] ?? 2);
  const midnight = Math.floor((Date.now() + TZ_HOURS * 3_600_000) / 86_400_000) * 86_400_000 - TZ_HOURS * 3_600_000;
  const jobs: (() => Promise<unknown>)[] = [];

  for (let back = DAYS; back >= 1; back--) {
    const day = midnight - back * 86_400_000;
    const weekend = [0, 5, 6].includes(new Date(day + TZ_HOURS * 3_600_000).getUTCDay());
    const count = Math.round((weekend ? 24 : 15) * (0.8 + random() * 0.4) * (1 + (DAYS - back) / 150));
    for (let i = 0; i < count; i++) {
      const at = new Date(day + weighted(HOURS) * 3_600_000 + Math.floor(random() * 3_600_000));
      const type: OrderType = (["DELIVERY", "PICKUP", "DINE_IN"] as const)[weighted([5, 2, 3])];
      const source: OrderSource = type === "DINE_IN" || (type === "PICKUP" && random() < 0.5) ? "POS" : "WEB";
      const lines = Array.from({ length: 1 + weighted([4, 5, 3]) }, () => products[weighted(weights)]).map((product) => {
        const selection = { ...defaultSelection(product), quantity: 1 + weighted([7, 3, 1]) };
        return { product, selection, priced: priceLine(product, selection) };
      }).filter((l) => l.priced.ok);
      if (!lines.length) continue;
      const zone = type === "DELIVERY" ? pick(zones) : null;
      const discount = random() < 0.12 ? { type: "PERCENT" as const, value: 10, minSubtotal: 0, maxDiscount: 500 } : null;
      const totals = orderTotals({ lineTotals: lines.map((l) => l.priced.lineTotal), type, discount, zone, taxRate: settings.taxRate, currency: settings.currency });
      const cancelled = random() < 0.03;
      const done = new Date(at.getTime() + (25 + random() * 30) * 60_000);
      jobs.push(() => db.order.create({
        data: {
          idempotencyKey: randomUUID(), isDemo: true, source, type, status: cancelled ? "CANCELLED" : "COMPLETED", customerName: "Demo customer",
          addressLine: zone ? "Demo address" : null, zoneId: zone?.id, zoneName: zone?.name, cancelReason: cancelled ? "Demo" : null,
          subtotal: totals.subtotal, discountTotal: totals.discountTotal, discountLabel: discount ? "Demo 10%" : null, deliveryFee: totals.deliveryFee,
          taxRate: settings.taxRate, taxTotal: totals.taxTotal, total: totals.total, createdAt: at, completedAt: cancelled ? null : done,
          items: {
            create: lines.map(({ product, selection, priced }) => ({
              productId: product.id, productName: product.name, categoryName: product.categoryName, variantId: priced.variant?.id, variantName: priced.variant?.name,
              unitPrice: priced.unitPrice, quantity: selection.quantity, lineTotal: priced.lineTotal,
            })),
          },
          payment: { create: { method: type === "DELIVERY" ? "COD" : source === "POS" ? "CASH" : "COUNTER", amount: totals.total, status: cancelled ? "VOID" : "PAID", paidAt: cancelled ? null : done } },
        },
      }));
    }
    const expense = (category: string, description: string, amount: number) =>
      jobs.push(() => db.expense.create({ data: { category, description, amount, spentOn: new Date(new Date(day + TZ_HOURS * 3_600_000).toISOString().slice(0, 10)), isDemo: true } }));
    if (back % 3 === 0) expense("Groceries", "Demo: meat, dairy and vegetables", 14_000 + Math.round(random() * 60) * 100);
    if (back % 7 === 0) expense("Packaging", "Demo: boxes and cups", 5_500);
    if (back % 30 === 5) expense("Utilities", "Demo: gas and electricity", 48_000);
  }
  for (let i = 0; i < jobs.length; i += 5) await Promise.all(jobs.slice(i, i + 5).map((job) => job()));
  console.log(`${jobs.length} demo rows added.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
