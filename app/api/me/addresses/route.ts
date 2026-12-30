import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { address } from "@/lib/schemas";

export const POST = route({ roles: ["CUSTOMER"], schema: address }, async ({ body, user }) => {
  const count = await db.address.count({ where: { userId: user.id } });
  if (count >= 10) throw new AppError("You can save up to 10 addresses. Remove one first.", 409);
  const isDefault = body.isDefault || count === 0;
  return db.$transaction(async (tx) => {
    if (isDefault) await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    return tx.address.create({ data: { ...body, isDefault, userId: user.id } });
  });
});
