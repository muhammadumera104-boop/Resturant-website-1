import { randomUUID } from "node:crypto";
import { beforeAll, expect, test } from "vitest";
import { db } from "@/lib/db";
import { loadProducts } from "@/lib/menu";
import { assignRider, changeStatus, createOrder, quote, riderAction, takePayment, type OrderInput } from "@/lib/orders";
import { defaultSelection } from "@/lib/pricing";
import { dayRange, salesReport, today } from "@/lib/reports";

type Actor = Parameters<typeof createOrder>[1];
const actors = {} as Record<"owner" | "manager" | "rider" | "rider2" | "customer" | "other", Actor>;
let zoneId: string, productId: string;
let items: OrderInput["items"];

beforeAll(async () => {
  if (!process.env.DATABASE_URL?.includes("thanda_test")) throw new Error("Tests need the test database.");
  await db.order.deleteMany();
  await db.discount.deleteMany({ where: { code: { startsWith: "TEST" } } });
  await db.user.deleteMany({ where: { email: { endsWith: "@orders.test" } } });
  for (const [name, role] of [["owner", "OWNER"], ["manager", "MANAGER"], ["rider", "RIDER"], ["rider2", "RIDER"], ["customer", "CUSTOMER"], ["other", "CUSTOMER"]] as const)
    actors[name] = await db.user.create({ data: { name, email: `${name}@orders.test`, role, passwordHash: "x" } });
  await db.openingHour.updateMany({ data: { closed: false, opensAt: 0, closesAt: 1440 } });
  await db.restaurantSettings.updateMany({ data: { acceptingOrders: true } });
  zoneId = (await db.deliveryZone.findFirstOrThrow({ where: { active: true }, orderBy: { sortOrder: "asc" } })).id;
  const row = await db.product.findUniqueOrThrow({ where: { slug: "chicken-karahi" } });
  productId = row.id;
  const [product] = await loadProducts([row.id]);
  items = [{ ...defaultSelection(product), quantity: 2 }];
  expect((await quote({ source: "WEB", type: "PICKUP", items }, null, null)).problems).toEqual([]);
});

const web = (over: Partial<OrderInput> = {}): OrderInput => ({
  source: "WEB", type: "DELIVERY", items, zoneId, idempotencyKey: randomUUID(), customerId: actors.customer.id, customerName: "Test", customerPhone: "03001234567",
  addressLine: "House 1", method: "COD", ...over,
});

test("a double click makes one order, and stock drops once", async () => {
  const input = web();
  const before = await db.recipeItem.findFirstOrThrow({ where: { productId }, include: { ingredient: true } });
  const [a, b] = await Promise.all([createOrder(input, actors.customer), createOrder(input, actors.customer)]);
  expect(a.order.id).toBe(b.order.id);
  const after = await db.ingredient.findUniqueOrThrow({ where: { id: before.ingredientId } });
  const moves = await db.inventoryMovement.findMany({ where: { orderId: a.order.id, ingredientId: before.ingredientId } });
  expect(moves).toHaveLength(1);
  expect(Number(before.ingredient.stock) - Number(after.stock)).toBeCloseTo(-Number(moves[0].quantity));
  // Someone else cannot fetch the order by guessing its key.
  await expect(createOrder({ ...input, customerId: actors.other.id }, actors.other)).rejects.toThrow();
});

test("the browser cannot choose the price or the payment type", async () => {
  await expect(createOrder(web({ expectedTotal: 1 }), actors.customer)).rejects.toThrow(/Prices changed/);
  await expect(createOrder(web({ method: "CASH" }), actors.customer)).rejects.toThrow();
  await expect(createOrder(web({ zoneId: null }), actors.customer)).rejects.toThrow();
  await expect(createOrder(web({ manualDiscount: { type: "PERCENT", value: 5 } }), actors.customer)).rejects.toMatchObject({ status: 403 });
});

test("the last use of a code goes to one order only", async () => {
  const code = await db.discount.create({ data: { code: "TESTLAST", title: "t", type: "FIXED", value: 100, minSubtotal: 0, usageLimit: 1, active: true } });
  const results = await Promise.allSettled([actors.customer, actors.other].map((who) => createOrder(web({ code: "testlast", customerId: who.id }), who)));
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  expect((await db.discount.findUniqueOrThrow({ where: { id: code.id } })).usedCount).toBe(1);
});

test("managers have a discount limit, the owner does not", async () => {
  const pos = (value: number) => web({ source: "POS", type: "PICKUP", method: "CASH", customerId: null, manualDiscount: { type: "PERCENT", value } });
  await expect(createOrder(pos(50), actors.manager)).rejects.toThrow(/Managers can give/);
  const { order } = await createOrder(pos(50), actors.owner);
  expect(order.status).toBe("CONFIRMED");
  expect((await db.payment.findUniqueOrThrow({ where: { orderId: order.id } })).status).toBe("PAID");
});

test("delivery from kitchen to door", async () => {
  const { order } = await createOrder(web(), actors.customer);
  await expect(changeStatus(order.id, "READY", actors.manager)).rejects.toThrow();
  for (const step of ["CONFIRMED", "PREPARING", "READY"] as const) await changeStatus(order.id, step, actors.manager);
  await assignRider(order.id, actors.rider.id, actors.manager);
  const job = await db.deliveryAssignment.findFirstOrThrow({ where: { orderId: order.id } });
  await expect(riderAction(job.id, "accept", actors.rider2)).rejects.toThrow();
  await expect(riderAction(job.id, "deliver", actors.rider)).rejects.toThrow();
  for (const step of ["accept", "pickup", "deliver"] as const) await riderAction(job.id, step, actors.rider);
  const done = await db.order.findUniqueOrThrow({ where: { id: order.id }, include: { payment: true } });
  expect(done.status).toBe("COMPLETED");
  expect(done.payment).toMatchObject({ status: "PAID", collectedById: actors.rider.id });
});

test("cancelling puts stock back; a customer can only cancel a new order", async () => {
  const { order } = await createOrder(web(), actors.customer);
  await expect(changeStatus(order.id, "CANCELLED", actors.other)).rejects.toThrow();
  await changeStatus(order.id, "CANCELLED", actors.customer, "Changed my mind");
  const sums = await db.inventoryMovement.groupBy({ by: ["ingredientId"], where: { orderId: order.id }, _sum: { quantity: true } });
  expect(sums.length).toBeGreaterThan(0);
  for (const s of sums) expect(Number(s._sum.quantity)).toBeCloseTo(0);
  const second = (await createOrder(web(), actors.customer)).order;
  await changeStatus(second.id, "CONFIRMED", actors.manager);
  await expect(changeStatus(second.id, "CANCELLED", actors.customer)).rejects.toThrow();
});

test("counter payment gives the right change, once", async () => {
  const { order } = await createOrder(web({ type: "PICKUP", method: "COUNTER" }), actors.customer);
  await expect(takePayment(order.id, 1, actors.manager)).rejects.toThrow();
  await takePayment(order.id, Number(order.total) + 50, actors.manager);
  expect(Number((await db.payment.findUniqueOrThrow({ where: { orderId: order.id } })).changeGiven)).toBe(50);
  await expect(takePayment(order.id, null, actors.manager)).rejects.toThrow();
});

test("the report matches the orders in the database", async () => {
  const tz = "Asia/Karachi", day = today(tz);
  const report = await salesReport(dayRange(day, day, tz), tz);
  const rows = await db.order.findMany({ where: { status: { not: "CANCELLED" } } });
  const revenue = rows.reduce((sum, o) => sum + Number(o.total), 0);
  expect(report).toMatchObject({ orders: rows.length, revenue, hasDemo: false });
  expect(report.byDay).toHaveLength(1);
  expect(report.byDay[0]).toMatchObject({ day, revenue });
  expect(report.byType.reduce((s, r) => s + r.revenue, 0)).toBe(revenue);
  expect(report.byHour.reduce((s, r) => s + r.orders, 0)).toBe(rows.length);
});

test("an unpaid counter order cannot be handed over", async () => {
  const { order } = await createOrder(web({ type: "PICKUP", method: "COUNTER" }), actors.customer);
  for (const status of ["CONFIRMED", "PREPARING", "READY"] as const) await changeStatus(order.id, status, actors.manager);
  await expect(changeStatus(order.id, "COMPLETED", actors.manager)).rejects.toThrow("Take the payment");
  await takePayment(order.id, null, actors.manager);
  await changeStatus(order.id, "COMPLETED", actors.manager);
});
