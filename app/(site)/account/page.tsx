import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/site/order-list";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage() {
  const user = await requirePage(["CUSTOMER"], "/account");
  const [s, orders, address] = await Promise.all([
    getSettings(),
    db.order.findMany({ where: { customerId: user.id }, include: { items: { select: { productName: true, quantity: true } } }, orderBy: { createdAt: "desc" }, take: 3 }),
    db.address.findFirst({ where: { userId: user.id }, orderBy: { isDefault: "desc" }, include: { zone: true } }),
  ]);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
      <section>
        <h2 className="mb-4 text-2xl font-bold">Latest orders</h2>
        {orders.length ? <OrderList orders={orders} currency={s.currency} timezone={s.timezone} /> : <div className="panel p-6"><p>You have not ordered yet.</p><Link className="btn mt-4" href="/menu">See the menu</Link></div>}
      </section>
      <section className="panel p-5">
        <h2 className="text-xl font-bold">Delivery address</h2>
        {address ? <p className="mt-2">{address.label}<br />{address.line1}{address.line2 && <>, {address.line2}</>}{address.zone && <><br />{address.zone.name}</>}</p> : <p className="mt-2">None saved. Add one to make checkout quicker.</p>}
        <Link className="link mt-3 inline-block" href="/account/addresses">{address ? "Change addresses" : "Add an address"}</Link>
      </section>
    </div>
  );
}
