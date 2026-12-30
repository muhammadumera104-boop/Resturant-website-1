import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { notifyStaff } from "@/lib/notify";
import { feedback } from "@/lib/schemas";

export const POST = route({ roles: ["CUSTOMER"], schema: feedback }, async ({ params, body, user }) => {
  const order = await db.order.findFirst({ where: { id: params.id, customerId: user.id, status: "COMPLETED" }, include: { feedback: true } });
  if (!order) throw new AppError("You can review an order once it is complete.", 409);
  if (order.feedback) throw new AppError("You have already reviewed this order.", 409);
  // Reviews stay private until the restaurant publishes them.
  await db.feedback.create({ data: { ...body, orderId: order.id, userId: user.id, name: user.name } });
  await notifyStaff(db, { title: `${body.rating}-star review for order #${order.number}`, href: "/admin/feedback" });
});
