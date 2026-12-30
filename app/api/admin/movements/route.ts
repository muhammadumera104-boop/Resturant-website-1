import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { movement } from "@/lib/schemas";

export const POST = route({ roles: ["OWNER", "MANAGER"], schema: movement }, async ({ body, user }) => {
  if (!user.canManageInventory) throw new AppError("Your account cannot change stock.", 403);
  if (body.type !== "ADJUSTMENT" && body.quantity === 0) throw new AppError("Write how much.", 422, { quantity: "Write how much." });
  await db.$transaction(async (tx) => {
    // Lock the row: a count and a sale at the same moment must not overwrite each other.
    const [row] = await tx.$queryRaw<{ stock: unknown }[]>`SELECT "stock" FROM "Ingredient" WHERE "id" = ${body.ingredientId} FOR UPDATE`;
    if (!row) throw new AppError("Ingredient not found.", 404);
    // An adjustment is a count: the number typed is what is on the shelf now.
    const change = body.type === "PURCHASE" ? body.quantity : body.type === "WASTE" ? -body.quantity : body.quantity - Number(row.stock);
    if (change === 0) return;
    await tx.ingredient.update({ where: { id: body.ingredientId }, data: { stock: { increment: change } } });
    await tx.inventoryMovement.create({ data: { ingredientId: body.ingredientId, type: body.type, quantity: change, note: body.note, userId: user.id } });
  });
});
