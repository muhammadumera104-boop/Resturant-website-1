import "server-only";
import type { Prisma, Role } from "@/generated/prisma/client";
import { db } from "./db";

type Client = Prisma.TransactionClient | typeof db;
type Note = { title: string; body?: string; href?: string };

export const notifyUser = (client: Client, userId: string, note: Note) => client.notification.create({ data: { userId, ...note } });

export async function notifyStaff(client: Client, note: Note, roles: Role[] = ["OWNER", "MANAGER"]) {
  const staff = await client.user.findMany({ where: { role: { in: roles }, active: true }, select: { id: true } });
  await client.notification.createMany({ data: staff.map((s) => ({ userId: s.id, ...note })) });
}

export const audit = (client: Client, actorId: string, action: string, entity: string, entityId: string | null, summary: string) =>
  client.auditLog.create({ data: { actorId, action, entity, entityId, summary: summary.slice(0, 500) } });
