import { rateLimit, route } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { reset } from "@/lib/schemas";
import { spendToken } from "@/lib/tokens";

export const POST = route({ schema: reset }, async ({ body }) => {
  await rateLimit("reset", 20, 3600);
  const passwordHash = await hashPassword(body.password);
  const userId = await spendToken(body.token, "RESET_PASSWORD");
  // The link came by email, so the address is confirmed too. Every device is signed out.
  await db.$transaction([db.user.update({ where: { id: userId }, data: { passwordHash, emailVerifiedAt: new Date() } }), db.session.deleteMany({ where: { userId } })]);
});
