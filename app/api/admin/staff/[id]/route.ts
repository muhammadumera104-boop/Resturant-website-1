import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { audit } from "@/lib/notify";
import { hashPassword } from "@/lib/password";
import { staff } from "@/lib/schemas";

export const PUT = route({ roles: ["OWNER"], schema: staff }, async ({ params, body: { password, canManageInventory, vehicle, ...data }, user }) => {
  const passwordHash = password ? await hashPassword(password) : undefined;
  await db.$transaction(async (tx) => {
    // Lock the owners first, so two requests cannot each remove "the other" last owner.
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "role" = 'OWNER' FOR UPDATE`;
    const before = await tx.user.findFirst({ where: { id: params.id, role: { not: "CUSTOMER" } } });
    if (!before) throw new AppError("Staff member not found.", 404);
    const losesOwner = before.role === "OWNER" && before.active && (data.role !== "OWNER" || !data.active);
    if (losesOwner && (await tx.user.count({ where: { role: "OWNER", active: true, id: { not: before.id } } })) === 0) throw new AppError("There must always be one active owner.", 409);
    if (before.role === "RIDER" && (data.role !== "RIDER" || !data.active) && (await tx.deliveryAssignment.count({ where: { riderId: before.id, status: { in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] } } }))) throw new AppError("This rider still has a delivery. Finish or reassign it first.", 409);
    await tx.user.update({ where: { id: before.id }, data: { ...data, passwordHash, staffProfile: { upsert: { update: { canManageInventory, vehicle }, create: { canManageInventory, vehicle } } } } });
    // A new password, role or a switched-off account ends their sessions.
    if (before.id !== user.id && (passwordHash || !data.active || data.role !== before.role)) await tx.session.deleteMany({ where: { userId: before.id } });
    await audit(tx, user.id, "update", "Staff", before.id, `Changed ${data.name} (${data.role.toLowerCase()}${data.active ? "" : ", switched off"}${passwordHash ? ", new password" : ""})`);
  });
});
