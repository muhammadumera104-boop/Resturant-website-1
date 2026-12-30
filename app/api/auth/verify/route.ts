import { rateLimit, route } from "@/lib/api";
import { db } from "@/lib/db";
import { verify } from "@/lib/schemas";
import { spendToken } from "@/lib/tokens";

export const POST = route({ schema: verify }, async ({ body }) => {
  await rateLimit("verify", 30, 3600);
  await db.user.update({ where: { id: await spendToken(body.token, "VERIFY_EMAIL") }, data: { emailVerifiedAt: new Date() } });
});
