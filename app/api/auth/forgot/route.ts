import { after } from "next/server";
import { rateLimit, route } from "@/lib/api";
import { db } from "@/lib/db";
import { emailReady } from "@/lib/email";
import { forgot } from "@/lib/schemas";
import { sendReset } from "@/lib/tokens";

export const POST = route({ schema: forgot }, async ({ body }) => {
  await rateLimit("forgot", 10, 3600);
  await rateLimit("forgot-email", 4, 3600, body.email);
  // The same answer either way, so this cannot be used to find out who has an account.
  after(async () => {
    const user = await db.user.findUnique({ where: { email: body.email } });
    if (user?.active) await sendReset(user);
  });
  return { emailReady };
});
