import { rateLimit, route } from "@/lib/api";
import { db } from "@/lib/db";
import { notifyStaff } from "@/lib/notify";
import { contact } from "@/lib/schemas";

export const POST = route({ schema: contact }, async ({ body }) => {
  await rateLimit("contact", 5, 3600);
  await db.contactMessage.create({ data: body });
  await notifyStaff(db, { title: `New message: ${body.subject}`, body: `From ${body.name}`, href: "/admin/messages" });
});
