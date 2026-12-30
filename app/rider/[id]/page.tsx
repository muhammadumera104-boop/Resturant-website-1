import { MapPin, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/auto-refresh";
import { RiderStep } from "@/components/admin/rider-step";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Delivery" };

export default async function RiderJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requirePage(["RIDER"], `/rider/${id}`);
  // Finished jobs drop the customer's address and phone, so a rider cannot look them up later.
  const job = await db.deliveryAssignment.findFirst({ where: { id, riderId: user.id, status: { in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] } }, include: { order: { include: { payment: true, items: { include: { modifiers: true } } } } } });
  if (!job) notFound();
  const s = await getSettings();
  const o = job.order;
  const place = [o.addressLine, o.zoneName].filter(Boolean).join(", ");
  const paid = o.payment?.status === "PAID";
  return (
    <>
      <AutoRefresh seconds={10} />
      <h1 className="mb-4 text-2xl font-extrabold">Order #{o.number}</h1>
      <div className="grid gap-4">
        <section className="panel p-5"><h2 className="font-bold">{o.customerName}</h2><p className="my-2 text-lg font-semibold">{place}</p>{o.instructions && <p className="mb-3 rounded-md bg-hot-accent p-3 text-on-hot-accent">{o.instructions}</p>}
          <div className="grid grid-cols-2 gap-3">
            <a className="btn btn-line" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}><MapPin aria-hidden size={18} />Map</a>
            {o.customerPhone && <a className="btn btn-line" href={`tel:${o.customerPhone}`}><Phone aria-hidden size={18} />Call</a>}
          </div></section>
        <section className="panel p-5"><h2 className="mb-2 font-bold">Check the bag</h2><ul>{o.items.map((i) => <li key={i.id} className="py-1"><strong>{i.quantity} ×</strong> {i.productName}{i.variantName && `, ${i.variantName}`}</li>)}</ul></section>
        <p className="panel flex justify-between p-5 text-lg font-extrabold"><span>{paid ? "Already paid" : "Collect in cash"}</span><span className="tabular-nums">{money(Number(o.total), s.currency)}</span></p>
        <RiderStep id={job.id} status={job.status} orderStatus={o.status} due={money(Number(o.total), s.currency)} paid={paid} />
      </div>
    </>
  );
}
