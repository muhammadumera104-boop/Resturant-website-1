import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { OrderActions } from "@/components/admin/order-actions";
import { Empty, Head, StatusTag, TableBox, TypeTag } from "@/components/admin/ui";
import { pageOf, Pager } from "@/components/pager";
import type { Prisma } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime, money, timeOnly } from "@/lib/format";
import { nextStatus } from "@/lib/orders";
import { activeRiders, liveAssignment } from "@/lib/riders";
import { getSettings } from "@/lib/settings";

const size = 25;
const columns = [["New", ["NEW"]], ["In the kitchen", ["CONFIRMED", "PREPARING"]], ["Ready", ["READY"]], ["On the way", ["OUT_FOR_DELIVERY"]]] as const;

export const metadata = { title: "Orders" };

export default async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage(["OWNER", "MANAGER"], "/admin/orders");
  const query = await searchParams;
  const s = await getSettings();
  const history = query.view === "all";
  const tabs = (
    <>
      <Link href="/admin/orders" aria-current={!history ? "page" : undefined} className={`btn btn-small ${history ? "btn-line" : ""}`}>Live board</Link>
      <Link href="/admin/orders?view=all" aria-current={history ? "page" : undefined} className={`btn btn-small ${history ? "" : "btn-line"}`}>All orders</Link>
    </>
  );

  if (history) {
    const q = (query.q ?? "").trim().slice(0, 80);
    const number = /^#?\d{1,9}$/.test(q) ? Number(q.replace("#", "")) : null;
    const where: Prisma.OrderWhereInput = q ? { OR: [...(number ? [{ number }] : []), { customerName: { contains: q, mode: "insensitive" } }, { customerPhone: { contains: q } }] } : {};
    const [orders, count] = await Promise.all([
      db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (pageOf(query) - 1) * size, take: size, include: { payment: true } }),
      db.order.count({ where }),
    ]);
    return (
      <>
        <Head title="Orders" lead="Every order, from the website and the counter.">{tabs}</Head>
        <form className="mb-5 flex max-w-lg items-end gap-2">
          <input type="hidden" name="view" value="all" />
          <div className="grow"><label className="label" htmlFor="q">Order number, name or phone</label><input id="q" name="q" type="search" className="field" defaultValue={q} /></div>
          <button className="btn">Search</button>
        </form>
        {orders.length === 0 ? <Empty>No orders match.</Empty> : (
          <TableBox label="Orders">
            <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>Type</th><th>Status</th><th>Paid</th><th className="num">Total</th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td><Link className="link" href={`/admin/orders/${o.id}`}>#{o.number}</Link>{o.isDemo && <span className="ml-2 text-sm text-muted">demo</span>}</td>
                <td className="whitespace-nowrap">{dateTime(o.createdAt, s.timezone)}</td><td>{o.customerName}</td><td><TypeTag type={o.type} /></td><td><StatusTag status={o.status} /></td>
                <td>{o.payment?.status === "PAID" ? "Yes" : "No"}</td><td className="num">{money(Number(o.total), s.currency)}</td>
              </tr>))}</tbody>
          </TableBox>
        )}
        <Pager query={query} count={count} size={size} />
      </>
    );
  }

  const [orders, riders] = await Promise.all([
    db.order.findMany({
      where: { status: { in: ["NEW", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY"] } }, orderBy: { createdAt: "asc" }, take: 200,
      include: { payment: true, items: { include: { modifiers: true } }, assignments: liveAssignment },
    }),
    activeRiders(),
  ]);
  const now = new Date();
  return (
    <>
      <AutoRefresh seconds={10} />
      <Head title="Orders" lead="Updates by itself every 10 seconds.">{tabs}</Head>
      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
        {columns.map(([name, statuses]) => {
          const list = orders.filter((o) => (statuses as readonly string[]).includes(o.status));
          return (
            <section key={name} aria-label={name}>
              <h2 className="mb-3 flex items-center gap-2 border-b-4 border-ink pb-2 text-xl font-extrabold">{name}<span className="ml-auto tabular-nums">{list.length}</span></h2>
              <ul className="grid gap-3">
                {list.length === 0 && <li className="rounded-lg border border-dashed border-line p-5 text-center text-muted">Nothing here</li>}
                {list.map((o) => {
                  const late = o.promisedAt && o.promisedAt < now;
                  const rider = o.assignments[0]?.rider;
                  return (
                    <li key={o.id} className="panel p-4">
                      <div className="flex flex-wrap items-center gap-2"><Link className="link text-xl font-extrabold" href={`/admin/orders/${o.id}`}>#{o.number}</Link><TypeTag type={o.type} /><StatusTag status={o.status} /></div>
                      <p className="mt-1 font-semibold">{o.customerName}{o.tableNo && `, table ${o.tableNo}`}</p>
                      <p className={late ? "font-bold text-bad" : "text-muted"}>Placed {timeOnly(o.createdAt, s.timezone)}{o.promisedAt && `, due ${timeOnly(o.promisedAt, s.timezone)}`}{late && " (late)"}</p>
                      <ul className="my-3 border-y border-line py-2">
                        {o.items.map((i) => (
                          <li key={i.id} className="py-0.5"><strong className="tabular-nums">{i.quantity} ×</strong> {i.productName}{i.variantName && `, ${i.variantName}`}
                            {(i.modifiers.length > 0 || i.note) && <span className="block pl-6 text-sm text-muted">{i.modifiers.map((m) => m.optionName).join(", ")}{i.note && <strong className="block text-ink">Note: {i.note}</strong>}</span>}
                          </li>))}
                      </ul>
                      <p className="mb-3 flex justify-between font-bold"><span>{o.payment?.status === "PAID" ? "Paid" : o.type === "DELIVERY" ? "Cash on delivery" : "Not paid yet"}</span><span className="tabular-nums">{money(Number(o.total), s.currency)}</span></p>
                      {o.type === "DELIVERY" && <p className="mb-3 text-sm">{rider ? `Rider: ${rider.name}` : "No rider yet"}{o.zoneName && ` · ${o.zoneName}`}</p>}
                      <OrderActions small id={o.id} number={o.number} type={o.type} status={o.status} next={nextStatus(o.type, o.status)} paid={o.payment?.status === "PAID"} total={Number(o.total)} currency={s.currency} riders={riders} riderId={rider?.id ?? null} />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
