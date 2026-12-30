import "server-only";
import type { TokenType } from "@/generated/prisma/client";
import { hashToken, newToken } from "./auth";
import { db } from "./db";
import { appUrl, sendEmail } from "./email";
import { AppError } from "./errors";

async function issue(userId: string, type: TokenType, hours: number) {
  const token = newToken();
  // Only the newest link works.
  await db.$transaction([db.authToken.deleteMany({ where: { userId, type } }), db.authToken.create({ data: { id: hashToken(token), type, userId, expiresAt: new Date(Date.now() + hours * 3_600_000) } })]);
  return token;
}

/** Uses a link up. The delete is what stops it from working twice. */
export async function spendToken(token: string, type: TokenType) {
  const row = await db.authToken.findFirst({ where: { id: hashToken(token), type, expiresAt: { gt: new Date() } } });
  if (!row || !(await db.authToken.deleteMany({ where: { id: row.id } })).count) throw new AppError("This link has expired or was already used. Please ask for a new one.", 410);
  return row.userId;
}

export async function sendVerification(user: { id: string; name: string; email: string }) {
  const token = await issue(user.id, "VERIFY_EMAIL", 48);
  return sendEmail({ to: user.email, subject: "Confirm your email", lines: [`Hello ${user.name},`, "Please confirm that this email is yours. The link works for 48 hours."], action: { label: "Confirm my email", url: appUrl(`/verify-email?token=${token}`) } });
}

export async function sendReset(user: { id: string; name: string; email: string }) {
  const token = await issue(user.id, "RESET_PASSWORD", 1);
  return sendEmail({ to: user.email, subject: "Set a new password", lines: [`Hello ${user.name},`, "Use this link to set a new password. It works for one hour. If you did not ask for it, you can ignore this email."], action: { label: "Set a new password", url: appUrl(`/reset-password?token=${token}`) } });
}
