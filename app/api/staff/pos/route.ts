import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { createOrder } from "@/lib/orders";
import { pos } from "@/lib/schemas";

export const POST = route({ roles: ["OWNER", "MANAGER"], schema: pos }, async ({ body: { name, phone, ...body }, user }) => {
  const customer = body.customerId ? await db.user.findFirst({ where: { id: body.customerId, role: "CUSTOMER" } }) : null;
  if (body.customerId && !customer) throw new AppError("That customer was not found.", 404);
  const { order } = await createOrder({ ...body, source: "POS", customerId: customer?.id ?? null, customerName: name ?? customer?.name ?? "Walk-in", customerPhone: phone ?? customer?.phone, customerEmail: customer?.email }, user);
  return { id: order.id, number: order.number };
});
