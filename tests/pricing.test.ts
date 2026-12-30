import { expect, test } from "vitest";
import { openState } from "@/lib/hours";
import { discountAmount, orderTotals, priceLine, type MenuProduct } from "@/lib/pricing";
import { startOfDay } from "@/lib/reports";

const option = (id: string, priceDelta = 0, extra = {}) => ({ id, name: id, priceDelta, available: true, isDefault: false, requiresOptionId: null, ...extra });
const group = (id: string, minSelect: number, maxSelect: number, options: ReturnType<typeof option>[], extra = {}) =>
  ({ id, name: id, minSelect, maxSelect, countFromVariant: false, showWhenOptionId: null, options, ...extra });
const variant = (id: string, priceDelta: number, selectionCount: number | null = null) => ({ id, name: id, priceDelta, selectionCount, isDefault: id === "small", available: true });

const pizza = {
  id: "p", slug: "p", name: "Pizza", description: "", categoryName: "", categorySlug: "", basePrice: 1000, discountedPrice: 900, temperature: "HOT", prepMinutes: 10,
  dietary: [], available: true, featured: false, seasonal: false, image: null, alt: "", images: [],
  variants: [variant("small", 0, 1), variant("large", 500, 2)],
  groups: [
    group("crust", 1, 1, [option("thin"), option("stuffed", 200)]),
    group("cheese", 1, 1, [option("cheddar"), option("blue", 50)], { showWhenOptionId: "stuffed" }),
    group("toppings", 0, 2, [option("olives", 60), option("corn", 40), option("beef", 120)]),
    group("dips", 1, 1, [option("garlic"), option("chilli")], { countFromVariant: true }),
  ],
} as unknown as MenuProduct;
const price = (variantId: string | null, optionIds: string[], quantity = 1) => priceLine(pizza, { productId: "p", variantId, optionIds, quantity });

test("adds size, paid options and quantity to the discounted price", () => {
  expect(price("large", ["stuffed", "blue", "olives", "garlic"], 2)).toMatchObject({ ok: true, unitPrice: 1710, lineTotal: 3420 });
});

test("refuses choices the kitchen cannot make", () => {
  expect(price("small", ["garlic"]).ok).toBe(false); // no crust
  expect(price("small", ["thin", "stuffed", "cheddar", "garlic"]).ok).toBe(false); // two crusts
  expect(price("small", ["stuffed", "garlic"]).ok).toBe(false); // cheese is needed once the crust is stuffed
  expect(price("small", ["thin", "olives", "corn", "beef", "garlic"]).ok).toBe(false); // three toppings
  expect(price("small", ["thin", "garlic", "chilli"]).ok).toBe(false); // one dip with a small
  expect(price("small", ["thin", "garlic", "unknown"]).ok).toBe(false);
  expect(price("other", ["thin", "garlic"]).ok).toBe(false);
  expect(price("small", ["thin", "garlic"], 0).ok).toBe(false);
  expect(price("small", ["thin", "garlic"], 1.5).ok).toBe(false);
});

test("totals: discount first, then tax, then delivery", () => {
  const zone = { id: "z", name: "Z", fee: 150, minOrder: 0, freeAbove: 3000, etaMinutes: 40 };
  const discount = { type: "PERCENT" as const, value: 10, minSubtotal: 0, maxDiscount: null };
  const base = { type: "DELIVERY" as const, discount, zone, taxRate: 16, currency: "PKR" };
  expect(orderTotals({ ...base, lineTotals: [1000, 1000] })).toEqual({ subtotal: 2000, discountTotal: 200, taxTotal: 288, deliveryFee: 150, total: 2238 });
  expect(orderTotals({ ...base, lineTotals: [4000] }).deliveryFee).toBe(0);
  expect(orderTotals({ ...base, type: "PICKUP", lineTotals: [2000] }).deliveryFee).toBe(0);
  expect(discountAmount({ type: "FIXED", value: 500, minSubtotal: 0, maxDiscount: null }, 300)).toBe(300);
  expect(discountAmount({ type: "PERCENT", value: 50, minSubtotal: 0, maxDiscount: 200 }, 1000)).toBe(200);
});

test("opening hours that run past midnight", () => {
  const hours = Array.from({ length: 7 }, (_, day) => ({ day, closed: day === 1, opensAt: 8 * 60, closesAt: 25 * 60 }));
  const at = (iso: string) => openState(hours, "Asia/Karachi", new Date(iso)).open;
  expect(at("2026-01-04T07:00:00Z")).toBe(true); // Sunday noon in Lahore
  expect(at("2026-01-04T19:30:00Z")).toBe(true); // 00:30 Monday belongs to Sunday
  expect(at("2026-01-04T20:30:00Z")).toBe(false); // 01:30
  expect(at("2026-01-05T07:00:00Z")).toBe(false); // Monday is closed
});

test("a report day starts at local midnight", () => {
  expect(startOfDay("2026-03-01", "Asia/Karachi").toISOString()).toBe("2026-02-28T19:00:00.000Z");
  expect(startOfDay("2026-07-01", "Europe/London").toISOString()).toBe("2026-06-30T23:00:00.000Z");
});
