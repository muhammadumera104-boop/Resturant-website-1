import { rateLimit, route } from "@/lib/api";
import { emailReady } from "@/lib/email";
import { AppError } from "@/lib/errors";
import { sendVerification } from "@/lib/tokens";

export const POST = route({ roles: ["CUSTOMER", "OWNER", "MANAGER", "RIDER"] }, async ({ user }) => {
  await rateLimit("resend", 4, 3600, user.id);
  if (!emailReady && process.env.NODE_ENV === "production") throw new AppError("Email is not set up on this site yet. You can still order.", 503);
  if (!user.emailVerified && !(await sendVerification(user)) && emailReady) throw new AppError("The email could not be sent. Please try again later.", 502);
});
