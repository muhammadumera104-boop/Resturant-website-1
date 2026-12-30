import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/site/order-list";
import { Pager, pageOf } from "@/components/pager";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "My orders", robots: { index: false } };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const user = await requirePage(["CUSTOMER"], "/account/orders");
  const query = await searchParams;
  const page = pageOf(query);
  const where = { customerId: user.id };
  const [s, count, orders] = await Promise.all([
    getSettings(),
    db.order.count({ where }),
    db.order.findMany({ where, include: { items: { select: { productName: true, quantity: true } } }, orderBy: { createdAt: "desc" }, take: 20, skip: (page - 1) * 20 }),
  ]);
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold">Order history</h2>
      {orders.length ? <OrderList orders={orders} currency={s.currency} timezone={s.timezone} /> : <div className="panel p-6"><p>No orders here yet.</p><Link className="btn mt-4" href="/menu">See the menu</Link></div>}
      <Pager query={query} count={count} size={20} />
    </section>
  );
}
