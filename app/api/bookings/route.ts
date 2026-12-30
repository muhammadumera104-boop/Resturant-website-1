import { Prisma } from "@/generated/prisma/client";
import { rateLimit, route } from "@/lib/api";
import { bookingDays } from "@/lib/booking";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { clock } from "@/lib/format";
import { notifyStaff } from "@/lib/notify";
import { booking } from "@/lib/schemas";
import { getSettings } from "@/lib/settings";

export const POST = route({ schema: booking }, async ({ body }) => {
  await rateLimit("booking", 5, 3600);
  const { seats, ...data } = body;
  const s = await getSettings();
  if (!bookingDays(s.hours, s.timezone).some((d) => d.date === data.date && d.slots.includes(data.minutes))) throw new AppError("That time can no longer be booked. Pick another one.", 409);
  try {
    await db.tableBooking.create({ data: { ...data, seats: { create: seats.map((seat) => ({ seat, date: data.date, minutes: data.minutes })) } } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new AppError("Someone just took one of those seats. Pick another one.", 409);
    throw error;
  }
  await notifyStaff(db, { title: `Table for ${seats.length}: ${data.date}, ${clock(data.minutes)}`, body: `${data.name} wants a call back`, href: "/admin/bookings" });
});
