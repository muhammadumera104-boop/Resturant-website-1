import { rateLimit, route } from "@/lib/api";
import { startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/password";
import { changePassword } from "@/lib/schemas";

export const POST = route({ roles: ["OWNER", "MANAGER", "RIDER", "CUSTOMER"], schema: changePassword }, async ({ body, user }) => {
  await rateLimit("password", 10, 900, user.id);
  const { passwordHash } = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await verifyPassword(body.current, passwordHash))) throw new AppError("Your current password is not right.", 422, { current: "Your current password is not right." });
  // A new password signs out every other device.
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(body.password) } }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await startSession(user.id);
});
