import { after } from "next/server";
import { rateLimit, route } from "@/lib/api";
import { startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { hashPassword } from "@/lib/password";
import { register } from "@/lib/schemas";
import { sendVerification } from "@/lib/tokens";

export const POST = route({ schema: register }, async ({ body }) => {
  await rateLimit("register", 10, 3600);
  if (await db.user.findUnique({ where: { email: body.email } })) throw new AppError("This email already has an account. Sign in, or reset the password.", 409, { email: "This email already has an account." });
  const user = await db.user.create({
    data: {
      name: body.name, email: body.email, phone: body.phone, passwordHash: await hashPassword(body.password), role: "CUSTOMER", customerProfile: { create: {} },
      ...(body.line1 && { addresses: { create: { label: "Home", line1: body.line1, zoneId: body.zoneId, isDefault: true } } }),
    },
  });
  await startSession(user.id);
  after(() => sendVerification(user));
  return { home: "/account" };
});
