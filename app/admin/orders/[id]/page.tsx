import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/auto-refresh";
import { OrderActions } from "@/components/admin/order-actions";
import { Head, StatusTag, TypeTag } from "@/components/admin/ui";
import { orderParts, OrderReceipt } from "@/components/order-receipt";
import { PrintButton } from "@/components/print-button";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime, statusLabel } from "@/lib/format";
import { nextStatus } from "@/lib/orders";
import { activeRiders, liveAssignment } from "@/lib/riders";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Order" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePage(["OWNER", "MANAGER"], `/admin/orders/${id}`);
  const [order, riders, s] = await Promise.all([db.order.findUnique({ where: { id }, include: { ...orderParts, assignments: liveAssignment, staff: { select: { name: true } } } }), activeRiders(), getSettings()]);
  if (!order) notFound();
  const job = order.assignments[0];
  return (
    <>
      <AutoRefresh seconds={15} />
      <Head title={`Order #${order.number}`} lead={`Placed ${dateTime(order.createdAt, s.timezone)}${order.staff ? ` by ${order.staff.name} at the counter` : " on the website"}`}><TypeTag type={order.type} /><StatusTag status={order.status} /><PrintButton /></Head>
      <div className="no-print mb-6"><OrderActions id={order.id} number={order.number} type={order.type} status={order.status} next={nextStatus(order.type, order.status)} paid={order.payment?.status === "PAID"} total={Number(order.total)} currency={s.currency} riders={riders} riderId={job?.rider.id ?? null} /></div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <OrderReceipt order={order} s={s} full />
        <div className="no-print grid gap-6">
          <section className="panel p-5"><h2 className="mb-2 text-xl font-extrabold">Customer</h2>
            <p className="font-semibold">{order.customerId ? <Link className="link" href={`/admin/customers?q=${encodeURIComponent(order.customerPhone ?? order.customerName)}`}>{order.customerName}</Link> : order.customerName}</p>
            {order.customerPhone && <p><a className="link" href={`tel:${order.customerPhone}`}>{order.customerPhone}</a></p>}
            {order.addressLine && <p className="mt-2">{order.addressLine}{order.zoneName && `, ${order.zoneName}`}</p>}
            {order.instructions && <p className="mt-2"><strong>Instructions:</strong> {order.instructions}</p>}
            {order.cancelReason && <p className="mt-2 text-bad"><strong>Cancelled:</strong> {order.cancelReason}</p>}
          </section>
          {job && <section className="panel p-5"><h2 className="mb-2 text-xl font-extrabold">Rider</h2><p className="font-semibold">{job.rider.name}{job.rider.phone && <> · <a className="link" href={`tel:${job.rider.phone}`}>{job.rider.phone}</a></>}</p>
            <p className="text-muted">Assigned {dateTime(job.assignedAt, s.timezone)}{job.acceptedAt ? ", accepted" : ", not accepted yet"}{job.deliveredAt && `, delivered ${dateTime(job.deliveredAt, s.timezone)}`}</p></section>}
          <section className="panel p-5"><h2 className="mb-2 text-xl font-extrabold">What happened</h2>
            <ol className="grid gap-2">{order.events.map((e) => <li key={e.id} className="flex flex-wrap justify-between gap-x-4 border-b border-line pb-2 last:border-0"><span><strong>{statusLabel[e.status]}</strong>{e.note && `: ${e.note}`}</span><time className="text-muted">{dateTime(e.createdAt, s.timezone)}</time></li>)}</ol>
          </section>
        </div>
      </div>
    </>
  );
}
