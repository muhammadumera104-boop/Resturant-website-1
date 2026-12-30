import "server-only";
import { Prisma, type DiscountType, type OrderSource, type OrderStatus, type PaymentMethod } from "@/generated/prisma/client";
import type { CurrentUser } from "./auth";
import { db } from "./db";
import { AppError } from "./errors";
import { clock, money } from "./format";
import { openState } from "./hours";
import { loadProducts } from "./menu";
import { notifyStaff, notifyUser } from "./notify";
import { discountAmount, orderTotals, priceLine, type OrderType, type Selection } from "./pricing";
import { loadSettings, loadZones } from "./settings";

type Tx = Prisma.TransactionClient;
type Actor = Pick<CurrentUser, "id" | "role">;
export type ManualDiscount = { type: DiscountType; value: number };
export type QuoteInput = { source: OrderSource; type: OrderType; items: Selection[]; code?: string | null; zoneId?: string | null; manualDiscount?: ManualDiscount | null };

const isStaff = (actor: Actor | null) => actor?.role === "OWNER" || actor?.role === "MANAGER";

/** Prices a cart from the database. `problems` lists everything that stops it from being ordered. */
export async function quote(input: QuoteInput, actor: Actor | null, customerId: string | null) {
  const [settings, zones, products] = await Promise.all([loadSettings(), loadZones(), loadProducts([...new Set(input.items.map((i) => i.productId))])]);
  const problems: string[] = [];

  const lines = input.items.map((selection) => {
    const product = products.find((p) => p.id === selection.productId);
    if (!product) {
      problems.push("A dish in your cart is no longer on the menu. Please remove it.");
      return { product: null, selection, ok: false, errors: [{ message: "No longer on the menu." }], unitPrice: 0, lineTotal: 0, extras: 0, variant: null, options: [] };
    }
    const priced = priceLine(product, selection);
    problems.push(...priced.errors.map((e) => e.message));
    return { product, selection, ...priced };
  });
  if (!lines.length) problems.push("Your cart is empty.");

  const zone = input.type === "DELIVERY" ? (zones.find((z) => z.id === input.zoneId) ?? null) : null;
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  let discount: { id: string | null; label: string; type: DiscountType; value: number; minSubtotal: number; maxDiscount: number | null } | null = null;
  let codeError: string | null = null;
  if (input.manualDiscount && input.manualDiscount.value > 0) {
    if (!isStaff(actor)) throw new AppError("Only staff can give a discount by hand.", 403);
    discount = { id: null, label: "Counter discount", ...input.manualDiscount, minSubtotal: 0, maxDiscount: null };
    const percent = subtotal ? (discountAmount(discount, subtotal) / subtotal) * 100 : 0;
    if (discount.type === "PERCENT" && discount.value > 100) problems.push("A discount cannot be more than 100%.");
    else if (actor?.role === "MANAGER" && percent > settings.managerMaxDiscountPct) problems.push(`Managers can give up to ${settings.managerMaxDiscountPct}% off. Ask the owner for more.`);
  } else if (input.code?.trim()) {
    const code = input.code.trim().toUpperCase();
    const row = await db.discount.findUnique({ where: { code } });
    const now = new Date();
    const min = Number(row?.minSubtotal ?? 0);
    if (!row || !row.active || (row.startsAt && row.startsAt > now)) codeError = "We don't know this code.";
    else if (row.endsAt && row.endsAt < now) codeError = "This code has ended.";
    else if (row.usageLimit !== null && row.usedCount >= row.usageLimit) codeError = "This code has been used up.";
    else if (subtotal < min) codeError = `Add ${money(min - subtotal, settings.currency)} more to use ${code}.`;
    else if (row.perCustomerLimit !== null && !customerId && input.source === "WEB") codeError = "Sign in to use this code.";
    else if (row.perCustomerLimit !== null && !customerId) codeError = "Choose the customer first. This code has a limit per person.";
    else if (row.perCustomerLimit !== null && (await usesByCustomer(db, row.id, customerId as string)) >= row.perCustomerLimit) codeError = "You have already used this code.";
    else discount = { id: row.id, label: code, type: row.type, value: Number(row.value), minSubtotal: min, maxDiscount: row.maxDiscount === null ? null : Number(row.maxDiscount) };
  }

  const totals = orderTotals({ lineTotals: lines.map((l) => l.lineTotal), type: input.type, discount, zone, taxRate: settings.taxRate, currency: settings.currency });

  // The counter can always ring up a sale. These limits are for people ordering from the website.
  if (input.source === "WEB") {
    const state = openState(settings.hours, settings.timezone);
    if (!settings.acceptingOrders) problems.push(settings.pauseMessage || "We have paused online orders for a short while.");
    else if (!state.open) problems.push(state.opensAt === null ? "We are closed right now." : `We are closed right now. We open at ${clock(state.opensAt)}.`);
    if (input.type === "DELIVERY" && zone && subtotal < zone.minOrder) problems.push(`The smallest order for ${zone.name} is ${money(zone.minOrder, settings.currency)}.`);
  }
  if (input.type === "DELIVERY" && !settings.deliveryEnabled) problems.push("Delivery is switched off right now.");
  if (input.type === "PICKUP" && !settings.pickupEnabled) problems.push("Pickup is switched off right now.");
  if (input.type === "DINE_IN" && !settings.dineInEnabled) problems.push("Dine-in is switched off right now.");

  const cookMinutes = Math.max(0, ...lines.map((l) => l.product?.prepMinutes ?? 0));
  return { lines, totals, discount, codeError, zone, problems: [...new Set(problems)], etaMinutes: cookMinutes + (zone?.etaMinutes ?? 0), taxRate: settings.taxRate, taxLabel: settings.taxLabel, currency: settings.currency };
}
export type Quote = Awaited<ReturnType<typeof quote>>;

const usesByCustomer = (client: Tx | typeof db, discountId: string, customerId: string) =>
  client.order.count({ where: { discountId, customerId, status: { not: "CANCELLED" } } });

export type OrderInput = QuoteInput & {
  idempotencyKey: string; customerId: string | null; customerName: string; customerPhone?: string | null; customerEmail?: string | null;
  addressLine?: string | null; instructions?: string | null; tableNo?: string | null; method: PaymentMethod; tendered?: number | null; expectedTotal?: number;
};

export async function createOrder(input: OrderInput, actor: Actor) {
  const mine = { idempotencyKey: input.idempotencyKey, OR: [{ customerId: actor.id }, { staffId: actor.id }] };
  const earlier = await db.order.findFirst({ where: mine });
  if (earlier) return { order: earlier, repeated: true };

  if (input.type === "DELIVERY" && !input.addressLine?.trim()) throw new AppError("Add the delivery address.", 422, { addressLine: "Add the delivery address." });
  if (input.type === "DELIVERY" && !input.customerPhone) throw new AppError("The rider needs a phone number.", 422, { phone: "The rider needs a phone number." });
  if (input.type === "DELIVERY" ? input.method !== "COD" : input.method === "COD") throw new AppError("That payment method does not fit this kind of order.", 422);
  if (input.method === "CASH" && input.source === "WEB") throw new AppError("That payment method is for the counter only.", 422);

  const q = await quote(input, actor, input.customerId);
  if (input.type === "DELIVERY" && !q.zone) throw new AppError("Choose your delivery area.", 422, { zoneId: "Choose your delivery area." });
  if (q.problems.length) throw new AppError(q.problems[0], 409);
  if (input.code?.trim() && q.codeError) throw new AppError(q.codeError, 409);
  if (input.expectedTotal !== undefined && input.expectedTotal !== q.totals.total) throw new AppError(`Prices changed while you were ordering. The new total is ${money(q.totals.total, q.currency)}. Please check and order again.`, 409);
  const paidNow = input.method === "CASH";
  if (paidNow && (input.tendered ?? q.totals.total) < q.totals.total) throw new AppError("The cash received is less than the total.", 422, { tendered: "The cash received is less than the total." });

  try {
    const order = await db.$transaction(async (tx) => {
      if (q.discount?.id) {
        // The update locks the row, so two orders cannot both take the last use.
        const [used] = await tx.$queryRaw<{ perCustomerLimit: number | null }[]>`
          UPDATE "Discount" SET "usedCount" = "usedCount" + 1
          WHERE "id" = ${q.discount.id} AND "active" AND ("usageLimit" IS NULL OR "usedCount" < "usageLimit") RETURNING "perCustomerLimit"`;
        if (!used) throw new AppError("This code has been used up.", 409);
        if (used.perCustomerLimit !== null && input.customerId && (await usesByCustomer(tx, q.discount.id, input.customerId)) >= used.perCustomerLimit) throw new AppError("You have already used this code.", 409);
      }
      const status: OrderStatus = input.source === "POS" ? "CONFIRMED" : "NEW";
      const created = await tx.order.create({
        data: {
          idempotencyKey: input.idempotencyKey, source: input.source, type: input.type, status,
          customerId: input.customerId, customerName: input.customerName, customerPhone: input.customerPhone || null, customerEmail: input.customerEmail || null,
          staffId: input.source === "POS" ? actor.id : null,
          addressLine: input.type === "DELIVERY" ? input.addressLine : null, zoneId: q.zone?.id, zoneName: q.zone?.name,
          instructions: input.instructions || null, tableNo: input.type === "DINE_IN" ? input.tableNo || null : null,
          subtotal: q.totals.subtotal, discountTotal: q.totals.discountTotal, discountId: q.discount?.id, discountLabel: q.discount?.label,
          deliveryFee: q.totals.deliveryFee, taxRate: q.taxRate, taxTotal: q.totals.taxTotal, total: q.totals.total,
          promisedAt: new Date(Date.now() + q.etaMinutes * 60_000),
          items: {
            create: q.lines.map((l) => ({
              productId: l.product!.id, productName: l.product!.name, categoryName: l.product!.categoryName, variantId: l.variant?.id, variantName: l.variant?.name,
              unitPrice: l.unitPrice, quantity: l.selection.quantity, lineTotal: l.lineTotal, note: l.selection.note?.trim() || null,
              modifiers: { create: l.options.map((o) => ({ optionId: o.id, groupName: o.groupName, optionName: o.name, priceDelta: o.priceDelta })) },
            })),
          },
          events: { create: { status, actorId: actor.id } },
          payment: {
            create: {
              method: input.method, amount: q.totals.total, status: paidNow ? "PAID" : "PENDING",
              ...(paidNow && { tendered: input.tendered ?? q.totals.total, changeGiven: (input.tendered ?? q.totals.total) - q.totals.total, collectedById: actor.id, paidAt: new Date() }),
            },
          },
        },
      });
      await useStock(tx, created.id, created.number, q);
      if (input.source === "WEB") await notifyStaff(tx, { title: `New order #${created.number}`, body: `${input.customerName}, ${money(q.totals.total, q.currency)}`, href: `/admin/orders/${created.id}` });
      return created;
    }, { timeout: 20_000, maxWait: 10_000 });
    return { order, repeated: false };
  } catch (error) {
    // Two clicks at the same moment: the second one gets the first one's order.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const twin = await db.order.findFirst({ where: mine });
      if (twin) return { order: twin, repeated: true };
    }
    throw error;
  }
}

/** Takes the recipes' ingredients out of stock. Stock may go below zero: a wrong count must not stop a sale. */
async function useStock(tx: Tx, orderId: string, number: number, q: Quote) {
  const recipe = await tx.recipeItem.findMany({ where: { productId: { in: q.lines.map((l) => l.product!.id) } } });
  const need = new Map<string, number>();
  for (const line of q.lines) for (const r of recipe) {
    if (r.productId !== line.product!.id || (r.variantId && r.variantId !== line.variant?.id)) continue;
    need.set(r.ingredientId, (need.get(r.ingredientId) ?? 0) + Number(r.quantity) * line.selection.quantity);
  }
  // Always in the same order, so two orders cannot lock each other out.
  for (const [ingredientId, quantity] of [...need].sort(([a], [b]) => a.localeCompare(b))) {
    const after = await tx.ingredient.update({ where: { id: ingredientId }, data: { stock: { decrement: quantity } } });
    await tx.inventoryMovement.create({ data: { ingredientId, type: "SALE", quantity: -quantity, orderId, note: `Order #${number}` } });
    const low = Number(after.lowStock), stock = Number(after.stock);
    if (stock <= low && stock + quantity > low) await notifyStaff(tx, { title: `${after.name} is running low`, body: `${stock.toFixed(1)} ${after.unit} left`, href: "/admin/inventory" });
  }
}

export const nextStatus = (type: OrderType, status: OrderStatus): OrderStatus | null =>
  ({ NEW: "CONFIRMED", CONFIRMED: "PREPARING", PREPARING: "READY", READY: type === "DELIVERY" ? "OUT_FOR_DELIVERY" : "COMPLETED", OUT_FOR_DELIVERY: "COMPLETED", COMPLETED: null, CANCELLED: null } as const)[status];

const updates: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "is confirmed", PREPARING: "is being cooked", READY: "is ready", OUT_FOR_DELIVERY: "is on the way", COMPLETED: "is complete. Enjoy!", CANCELLED: "was cancelled",
};

export async function changeStatus(orderId: string, to: OrderStatus, actor: Actor, reason?: string) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { payment: true, assignments: { where: { status: { in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] } } } } });
    if (!order) throw new AppError("Order not found.", 404);
    if (order.status === "COMPLETED" || order.status === "CANCELLED") throw new AppError("This order is already closed.", 409);
    if (to === "CANCELLED") {
      if (actor.role === "CUSTOMER" && (order.customerId !== actor.id || order.status !== "NEW")) throw new AppError("The kitchen has already started. Please call us to cancel.", 409);
      if (actor.role !== "CUSTOMER" && !reason?.trim()) throw new AppError("Write why it is cancelled.", 422, { reason: "Write why it is cancelled." });
    } else {
      if (!isStaff(actor) && !(actor.role === "RIDER" && order.assignments[0]?.riderId === actor.id)) throw new AppError("Your account cannot do this.", 403);
      if (nextStatus(order.type, order.status) !== to) throw new AppError("The order has moved on. Refresh to see its latest status.", 409);
      if (to === "OUT_FOR_DELIVERY" && !order.assignments.length) throw new AppError("Assign a rider first.", 409);
      if (to === "COMPLETED" && order.type !== "DELIVERY" && order.payment?.status === "PENDING") throw new AppError("Take the payment before handing over.", 409);
    }
    const now = new Date();
    // The status in the filter makes sure two people cannot move the same order twice.
    const moved = await tx.order.updateMany({ where: { id: orderId, status: order.status }, data: { status: to, ...(to === "COMPLETED" && { completedAt: now }), ...(to === "CANCELLED" && { cancelReason: reason?.trim() || "Cancelled by the customer" }) } });
    if (!moved.count) throw new AppError("The order has moved on. Refresh to see its latest status.", 409);
    await tx.orderEvent.create({ data: { orderId, status: to, actorId: actor.id, note: to === "CANCELLED" ? reason?.trim() || null : null } });

    const active = order.assignments[0];
    if (active && to === "OUT_FOR_DELIVERY") await tx.deliveryAssignment.update({ where: { id: active.id }, data: { status: "PICKED_UP", acceptedAt: active.acceptedAt ?? now, pickedUpAt: now } });
    if (active && to === "COMPLETED") await tx.deliveryAssignment.update({ where: { id: active.id }, data: { status: "DELIVERED", deliveredAt: now } });
    if (active && to === "CANCELLED") {
      await tx.deliveryAssignment.update({ where: { id: active.id }, data: { status: "CANCELLED" } });
      await notifyUser(tx, active.riderId, { title: `Order #${order.number} was cancelled`, body: "Do not deliver it.", href: "/rider" });
    }
    // A delivered order means the rider has the cash.
    if (to === "COMPLETED" && order.payment?.status === "PENDING") await tx.payment.update({ where: { orderId }, data: { status: "PAID", paidAt: now, collectedById: actor.id } });
    if (to === "CANCELLED") {
      if (order.payment) await tx.payment.update({ where: { orderId }, data: { status: order.payment.status === "PAID" ? "REFUNDED" : "VOID" } });
      if (order.discountId) await tx.discount.updateMany({ where: { id: order.discountId, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
      // Once cooking has started the ingredients are gone.
      if (order.status === "NEW" || order.status === "CONFIRMED") {
        const sales = await tx.inventoryMovement.findMany({ where: { orderId, type: "SALE" }, orderBy: { ingredientId: "asc" } });
        for (const s of sales) await tx.ingredient.update({ where: { id: s.ingredientId }, data: { stock: { decrement: s.quantity } } });
        await tx.inventoryMovement.createMany({ data: sales.map((s) => ({ ingredientId: s.ingredientId, type: "RETURN" as const, quantity: s.quantity.negated(), orderId, note: `Order #${order.number} cancelled`, userId: actor.id })) });
      }
      if (actor.role === "CUSTOMER") await notifyStaff(tx, { title: `Order #${order.number} was cancelled by the customer`, href: `/admin/orders/${orderId}` });
    }
    if (order.customerId && order.customerId !== actor.id) await notifyUser(tx, order.customerId, { title: `Order #${order.number} ${updates[to]}`, body: to === "CANCELLED" ? reason : undefined, href: `/orders/${orderId}` });
    return { ...order, status: to };
  }, { timeout: 20_000, maxWait: 10_000 });
}

export async function assignRider(orderId: string, riderId: string, actor: Actor) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { assignments: { where: { status: { in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] } } } } });
    if (!order) throw new AppError("Order not found.", 404);
    if (order.type !== "DELIVERY") throw new AppError("Only delivery orders need a rider.", 409);
    if (!["CONFIRMED", "PREPARING", "READY"].includes(order.status)) throw new AppError(order.status === "NEW" ? "Confirm the order first." : "This order can no longer change rider.", 409);
    const rider = await tx.user.findFirst({ where: { id: riderId, role: "RIDER", active: true } });
    if (!rider) throw new AppError("That rider is not available.", 404);
    const current = order.assignments[0];
    if (current?.riderId === riderId) return rider;
    if (current) {
      await tx.deliveryAssignment.update({ where: { id: current.id }, data: { status: "CANCELLED" } });
      await notifyUser(tx, current.riderId, { title: `Order #${order.number} went to another rider`, href: "/rider" });
    }
    await tx.deliveryAssignment.create({ data: { orderId, riderId, assignedById: actor.id } });
    await notifyUser(tx, riderId, { title: `New delivery: order #${order.number}`, body: order.zoneName ?? undefined, href: "/rider" });
    return rider;
  }, { timeout: 20_000 });
}

export async function riderAction(assignmentId: string, action: "accept" | "pickup" | "deliver", rider: Actor) {
  const job = await db.deliveryAssignment.findFirst({ where: { id: assignmentId, riderId: rider.id } });
  if (!job) throw new AppError("Delivery not found.", 404);
  if (action === "accept") {
    const done = await db.deliveryAssignment.updateMany({ where: { id: assignmentId, status: "ASSIGNED" }, data: { status: "ACCEPTED", acceptedAt: new Date() } });
    if (!done.count) throw new AppError("This delivery has already moved on.", 409);
    return job;
  }
  if (action === "pickup" && job.status !== "ACCEPTED") throw new AppError("Accept the delivery first.", 409);
  if (action === "deliver" && job.status !== "PICKED_UP") throw new AppError("Pick the order up first.", 409);
  const order = await db.order.findUniqueOrThrow({ where: { id: job.orderId } });
  if (action === "pickup" && order.status !== "READY") throw new AppError("The kitchen has not marked it ready yet.", 409);
  await changeStatus(job.orderId, action === "pickup" ? "OUT_FOR_DELIVERY" : "COMPLETED", rider);
  return job;
}

/** Records cash taken for an order that is still open (counter payment). */
export async function takePayment(orderId: string, tendered: number | null, actor: Actor) {
  const payment = await db.payment.findUnique({ where: { orderId }, include: { order: { select: { type: true, status: true } } } });
  if (!payment) throw new AppError("Order not found.", 404);
  if (payment.status !== "PENDING") throw new AppError("This order is already paid or closed.", 409);
  if (payment.order.type === "DELIVERY") throw new AppError("The rider collects this payment at the door.", 409);
  const amount = Number(payment.amount);
  const cash = tendered ?? amount;
  if (cash < amount) throw new AppError("The cash received is less than the total.", 422, { tendered: "The cash received is less than the total." });
  const done = await db.payment.updateMany({ where: { orderId, status: "PENDING" }, data: { status: "PAID", paidAt: new Date(), collectedById: actor.id, tendered: cash, changeGiven: cash - amount } });
  if (!done.count) throw new AppError("This order is already paid or closed.", 409);
}
