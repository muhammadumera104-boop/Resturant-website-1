import { ActionButton } from "@/components/action-button";
import { Toggle } from "@/components/admin/row";
import { Empty, Head } from "@/components/admin/ui";
import { pageOf, Pager } from "@/components/pager";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { clock, dateTime } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const size = 20;

export const metadata = { title: "Bookings" };

export default async function Bookings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage(["OWNER", "MANAGER"], "/admin/bookings");
  const query = await searchParams;
  const s = await getSettings();
  const [rows, count] = await Promise.all([
    db.tableBooking.findMany({ include: { seats: { orderBy: { seat: "asc" } } }, orderBy: [{ handledAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }], skip: (pageOf(query) - 1) * size, take: size }),
    db.tableBooking.count(),
  ]);
  return (
    <>
      <Head title="Bookings" lead="Seats asked for on the Book a table page. Call the guest, then mark it confirmed. Removing a booking frees its seats." />
      {!rows.length ? <Empty>No bookings yet.</Empty> : (
        <ul className="grid gap-4">
          {rows.map((b) => (
            <li key={b.id} className="panel p-5">
              <h2 className="text-xl font-bold">{new Date(`${b.date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}, {clock(b.minutes)}</h2>
              <p>{b.name}, {b.seats.length === 1 ? "seat" : "seats"} {b.seats.map((x) => x.seat).join(", ")}</p>
              <p className="text-muted">Asked {dateTime(b.createdAt, s.timezone)}</p>
              {b.note && <p className="mt-2 max-w-3xl whitespace-pre-wrap break-words">{b.note}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a className="btn btn-line btn-small" href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}>Call {b.phone}</a>
                <Toggle resource="bookings" id={b.id} flag="handled" on={Boolean(b.handledAt)} name={b.name} words={["Confirmed", "Waiting"]} />
                <ActionButton url={`/api/admin/bookings/${b.id}`} method="DELETE" confirm={`Remove the booking for ${b.name}? The seats become free again.`} className="btn btn-bad btn-small">Remove</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager query={query} count={count} size={size} />
    </>
  );
}
