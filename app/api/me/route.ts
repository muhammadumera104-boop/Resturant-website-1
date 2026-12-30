import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { profile } from "@/lib/schemas";

export const PATCH = route({ roles: ["OWNER", "MANAGER", "RIDER", "CUSTOMER"], schema: profile }, async ({ body, user }) => {
  await db.user.update({ where: { id: user.id }, data: body });
});
