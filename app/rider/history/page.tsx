import { pageOf, Pager } from "@/components/pager";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime, money } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const size = 20;
export const metadata = { title: "Delivery history" };

export default async function RiderHistory({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePage(["RIDER"], "/rider/history");
  const query = await searchParams;
  const where = { riderId: user.id, status: "DELIVERED" as const };
  const [jobs, count, s] = await Promise.all([db.deliveryAssignment.findMany({ where, include: { order: { select: { number: true, zoneName: true, total: true } } }, orderBy: { deliveredAt: "desc" }, skip: (pageOf(query) - 1) * size, take: size }), db.deliveryAssignment.count({ where }), getSettings()]);
  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold">{count} delivered</h1>
      {count === 0 && <p className="panel p-6 text-muted">Deliveries you finish are listed here.</p>}
      <ul className="grid gap-2">{jobs.map((j) => <li key={j.id} className="panel flex justify-between gap-4 p-4"><span><strong>#{j.order.number}</strong> {j.order.zoneName}<span className="block text-sm text-muted">{j.deliveredAt && dateTime(j.deliveredAt, s.timezone)}</span></span><span className="font-bold tabular-nums">{money(Number(j.order.total), s.currency)}</span></li>)}</ul>
      <Pager query={query} count={count} size={size} />
    </>
  );
}
