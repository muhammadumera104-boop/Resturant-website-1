import { route } from "@/lib/api";
import { db } from "@/lib/db";

const everyone = ["OWNER", "MANAGER", "RIDER", "CUSTOMER"] as const;

export const GET = route({ roles: [...everyone] }, async ({ user }) => {
  const [items, unread] = await Promise.all([
    db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.notification.count({ where: { userId: user.id, readAt: null } }),
  ]);
  return { items, unread };
});

export const POST = route({ roles: [...everyone] }, async ({ user }) => {
  await db.notification.updateMany({ where: { userId: user.id, readAt: null }, data: { readAt: new Date() } });
});
