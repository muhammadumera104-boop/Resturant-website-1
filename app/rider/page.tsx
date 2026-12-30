import { MapPin } from "lucide-react";
import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { RiderStep } from "@/components/admin/rider-step";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { money, timeOnly } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const words = { ASSIGNED: "New for you", ACCEPTED: "Accepted", PICKED_UP: "On the way", DELIVERED: "Delivered", CANCELLED: "Cancelled" };

export const metadata = { title: "Deliveries" };

export default async function RiderHome() {
  const user = await requirePage(["RIDER"], "/rider");
  const s = await getSettings();
  const jobs = await db.deliveryAssignment.findMany({ where: { riderId: user.id, status: { in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] } }, include: { order: { include: { payment: true } } }, orderBy: { assignedAt: "asc" } });
  return (
    <>
      <AutoRefresh seconds={10} />
      <h1 className="mb-4 text-2xl font-extrabold">{jobs.length === 0 ? "No deliveries right now" : `${jobs.length} ${jobs.length === 1 ? "delivery" : "deliveries"}`}</h1>
      {jobs.length === 0 && <p className="panel p-6 text-muted">Stay close. A new delivery shows up here by itself.</p>}
      <ul className="grid gap-4">
        {jobs.map((j) => (
          <li key={j.id} className="panel p-5">
            <p className="flex items-center justify-between"><strong className="text-xl">#{j.order.number}</strong><span className="tag">{words[j.status]}</span></p>
            <p className="mt-2 flex gap-2 text-lg font-semibold"><MapPin aria-hidden size={22} className="mt-1 shrink-0" />{j.order.addressLine}{j.order.zoneName && `, ${j.order.zoneName}`}</p>
            <p className="mt-1 text-muted">{j.order.customerName}{j.order.promisedAt && `, due ${timeOnly(j.order.promisedAt, s.timezone)}`}</p>
            <Link className="btn btn-line my-3 w-full" href={`/rider/${j.id}`}>Address, phone and items</Link>
            <RiderStep id={j.id} status={j.status} orderStatus={j.order.status} due={money(Number(j.order.total), s.currency)} paid={j.order.payment?.status === "PAID"} />
          </li>))}
      </ul>
    </>
  );
}
