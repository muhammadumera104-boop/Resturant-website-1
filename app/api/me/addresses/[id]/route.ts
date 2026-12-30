import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { address } from "@/lib/schemas";

const own = async (id: string, userId: string) => {
  const row = await db.address.findFirst({ where: { id, userId } });
  if (!row) throw new AppError("Address not found.", 404);
  return row;
};

export const PUT = route({ roles: ["CUSTOMER"], schema: address }, async ({ params, body, user }) => {
  const row = await own(params.id, user.id);
  await db.$transaction(async (tx) => {
    if (body.isDefault) await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    await tx.address.update({ where: { id: row.id }, data: { ...body, isDefault: body.isDefault || row.isDefault } });
  });
});

export const DELETE = route({ roles: ["CUSTOMER"] }, async ({ params, user }) => {
  const row = await own(params.id, user.id);
  await db.address.delete({ where: { id: row.id } });
  if (row.isDefault) {
    const next = await db.address.findFirst({ where: { userId: user.id } });
    if (next) await db.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
});
