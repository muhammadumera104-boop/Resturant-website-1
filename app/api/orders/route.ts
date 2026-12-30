import { after } from "next/server";
import { rateLimit, route } from "@/lib/api";
import { emailOrder } from "@/lib/email";
import { createOrder } from "@/lib/orders";
import { checkout } from "@/lib/schemas";

export const POST = route({ roles: ["CUSTOMER"], schema: checkout }, async ({ body: { name, phone, ...body }, user }) => {
  await rateLimit("order", 12, 3600, user.id);
  const { order, repeated } = await createOrder({ ...body, source: "WEB", customerId: user.id, customerName: name, customerPhone: phone, customerEmail: user.email }, user);
  if (!repeated) after(() => emailOrder(order.id, "NEW"));
  return { id: order.id, number: order.number };
});
