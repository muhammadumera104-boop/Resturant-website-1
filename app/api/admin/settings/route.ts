import { revalidateTag } from "next/cache";
import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { audit } from "@/lib/notify";
import { settings } from "@/lib/schemas";

export const PUT = route({ roles: ["OWNER"], schema: settings }, async ({ body: { hours, ...data }, user }) => {
  await db.$transaction([
    db.restaurantSettings.update({ where: { id: 1 }, data }),
    ...hours.map(({ day, ...h }) => db.openingHour.upsert({ where: { day }, update: h, create: { day, ...h } })),
  ]);
  await audit(db, user.id, "update", "Settings", null, "Changed the restaurant settings");
  revalidateTag("settings", { expire: 0 });
});
