import { after } from "next/server";
import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { emailOrder } from "@/lib/email";
import { audit } from "@/lib/notify";
import { assignRider, changeStatus, takePayment } from "@/lib/orders";
import { orderAction } from "@/lib/schemas";

export const PATCH = route({ roles: ["OWNER", "MANAGER"], schema: orderAction }, async ({ params: { id }, body, user }) => {
  if (body.action === "assign") {
    const rider = await assignRider(id, body.riderId, user);
    await audit(db, user.id, "assign", "Order", id, `Assigned to ${rider.name}`);
  } else if (body.action === "pay") {
    await takePayment(id, body.tendered, user);
    await audit(db, user.id, "payment", "Order", id, "Cash payment recorded");
  } else {
    const to = body.action === "cancel" ? "CANCELLED" : body.status;
    const order = await changeStatus(id, to, user, body.action === "cancel" ? body.reason : undefined);
    if (to === "CANCELLED") await audit(db, user.id, "cancel", "Order", id, `Order #${order.number} cancelled: ${body.action === "cancel" ? body.reason : ""}`);
    after(() => emailOrder(id, to));
  }
});
