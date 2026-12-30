import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { audit } from "@/lib/notify";
import { hashPassword } from "@/lib/password";
import { staff } from "@/lib/schemas";

export const POST = route({ roles: ["OWNER"], schema: staff }, async ({ body: { password, canManageInventory, vehicle, ...data }, user }) => {
  if (!password) throw new AppError("Set a first password.", 422, { password: "Set a first password." });
  const row = await db.user.create({ data: { ...data, passwordHash: await hashPassword(password), emailVerifiedAt: new Date(), staffProfile: { create: { canManageInventory, vehicle } } } });
  await audit(db, user.id, "create", "Staff", row.id, `Added ${row.name} as ${row.role.toLowerCase()}`);
  return { id: row.id };
});
