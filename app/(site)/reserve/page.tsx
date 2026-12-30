import type { Metadata } from "next";
import Image from "next/image";
import { AutoRefresh } from "@/components/auto-refresh";
import { SeatPicker } from "@/components/site/seat-picker";
import { getUser } from "@/lib/auth";
import { bookingDays, seatKey } from "@/lib/booking";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: "Book a table", description: `Pick your own seats at the counter of ${s.name}. Two-hour sittings, seven days ahead.`, alternates: { canonical: "/reserve" } };
}

export default async function ReservePage() {
  const [s, user] = await Promise.all([getSettings(), getUser()]);
  const days = bookingDays(s.hours, s.timezone);
  const taken = await db.bookingSeat.findMany({ where: { date: { in: days.map((d) => d.date) } }, select: { date: true, minutes: true, seat: true } });
  return (
    <div className="bg-ink text-white">
      <AutoRefresh seconds={30} />
      <section className="relative isolate overflow-hidden">
        <Image src="/food/interior.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div className="wrap flex min-h-[24rem] flex-col justify-end py-10 sm:min-h-[30rem]">
          <h1 className="slice display text-[clamp(2.6rem,11vw,8.5rem)] leading-[.95]" aria-label="Book a table">
            <span aria-hidden="true">Book a table</span><span aria-hidden="true">Book a table</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg">Eight seats face the fire. Pick the ones you want, and we call you to confirm. Each sitting is two hours.</p>
        </div>
      </section>
      <SeatPicker days={days} taken={taken.map((t) => seatKey(t.date, t.minutes, t.seat))} name={user?.name} phone={user?.phone ?? undefined} callUs={s.phone} />
    </div>
  );
}
