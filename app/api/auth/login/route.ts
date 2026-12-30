import { rateLimit, route } from "@/lib/api";
import { homeFor, startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/password";
import { login } from "@/lib/schemas";

// Checked when the email is unknown, so the reply takes just as long and does not give away who has an account.
const decoy = hashPassword("no such account");

export const POST = route({ schema: login }, async ({ body }) => {
  await rateLimit("login", 30, 900);
  await rateLimit("login-email", 10, 900, body.email);
  const user = await db.user.findUnique({ where: { email: body.email } });
  const ok = await verifyPassword(body.password, user?.passwordHash ?? (await decoy));
  if (!user || !ok) throw new AppError("That email and password do not match.", 401);
  if (!user.active) throw new AppError("This account is switched off. Please talk to the owner.", 403);
  await db.rateLimit.deleteMany({ where: { key: `login-email:${body.email}` } });
  await startSession(user.id);
  return { home: homeFor(user.role) };
});
