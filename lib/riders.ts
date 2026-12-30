import "server-only";
import { db } from "./db";

/** Active riders with how many deliveries each is carrying now. */
export async function activeRiders() {
  const riders = await db.user.findMany({
    where: { role: "RIDER", active: true }, orderBy: { name: "asc" },
    select: { id: true, name: true, _count: { select: { deliveries: { where: { status: { in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] } } } } } },
  });
  return riders.map((r) => ({ id: r.id, name: r.name, busy: r._count.deliveries }));
}
export const liveAssignment = { where: { status: { not: "CANCELLED" as const } }, orderBy: { assignedAt: "desc" as const }, take: 1, include: { rider: { select: { id: true, name: true, phone: true } } } };
