import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/generated/prisma/client";
import { db } from "./db";

const COOKIE = "tg_session";
const DAYS = 30;
const secure = process.env.NODE_ENV === "production" && !process.env.APP_URL?.startsWith("http://localhost");

// Only the hash is stored, so a leaked database cannot be used to sign in.
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

export type CurrentUser = { id: string; name: string; email: string; phone: string | null; role: Role; emailVerified: boolean; canManageInventory: boolean };

export const getUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({ where: { id: hashToken(token) }, include: { user: { include: { staffProfile: true } } } });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;
  const { id, name, email, phone, role, emailVerifiedAt, staffProfile } = session.user;
  return { id, name, email, phone, role, emailVerified: Boolean(emailVerifiedAt), canManageInventory: role === "OWNER" || Boolean(role === "MANAGER" && staffProfile?.canManageInventory) };
});

export async function startSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  await db.session.create({ data: { id: hashToken(token), userId, expiresAt } });
  await db.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", expires: expiresAt });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: hashToken(token) } });
  jar.delete(COOKIE);
}

export const homeFor = (role: Role) => (role === "RIDER" ? "/rider" : role === "CUSTOMER" ? "/account" : "/admin");

/** For pages. Signed-out visitors go to login, the wrong role goes to its own home. */
export async function requirePage(roles: Role[], next: string): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!roles.includes(user.role)) redirect(homeFor(user.role));
  return user;
}
