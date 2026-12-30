import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { HourChart, RevenueChart } from "@/components/admin/charts";
import { Card, Ranked, Stats } from "@/components/admin/sales";
import { DemoNote, Head, StatusTag } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { money, timeOnly, typeLabel } from "@/lib/format";
import { dayRange, salesReport, shiftDay, today } from "@/lib/reports";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Today" };

const live = ["NEW", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY"] as const;
const boxes = [
  { label: "New", of: ["NEW"] },
  { label: "In the kitchen", of: ["CONFIRMED", "PREPARING"] },
  { label: "Ready", of: ["READY"] },
  { label: "On the way", of: ["OUT_FOR_DELIVERY"] },
];

export default async function Today() {
  const user = await requirePage(["OWNER", "MANAGER"], "/admin");
  const s = await getSettings();
  const owner = user.role === "OWNER";
  const day = today(s.timezone);
  const [orders, soldOut, stock, now, trend] = await Promise.all([
    db.order.findMany({
      where: { status: { in: [...live] } },
      orderBy: { createdAt: "asc" },
      select: { id: true, number: true, type: true, status: true, customerName: true, createdAt: true, promisedAt: true,
        assignments: { where: { status: { not: "CANCELLED" } }, orderBy: { assignedAt: "desc" }, take: 1, select: { rider: { select: { name: true } } } } },
    }),
    db.product.findMany({ where: { archived: false, available: false }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.ingredient.findMany({ where: { active: true }, select: { id: true, name: true, unit: true, stock: true, lowStock: true }, orderBy: { name: "asc" } }),
    salesReport(dayRange(day, day, s.timezone), s.timezone),
    owner ? salesReport(dayRange(shiftDay(day, -13), day, s.timezone), s.timezone) : null,
  ]);
  const low = stock.filter((i) => i.stock.lte(i.lowStock));
  const cash = (n: number) => money(n, s.currency);
  const waiting = orders.filter((o) => o.type === "DELIVERY" && o.status === "READY" && !o.assignments.length).length;

  return (
    <div className="grid gap-6">
      <AutoRefresh seconds={20} />
      <Head title={`Salam, ${user.name.split(" ")[0]}`} lead="What is happening right now. This page updates by itself.">
        <Link href="/admin/pos" className="btn">Take an order</Link>
      </Head>
      {(now.hasDemo || trend?.hasDemo) && <DemoNote />}

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {boxes.map((b) => (
          <li key={b.label}>
            <Link href="/admin/orders" className="panel block p-4 hover:border-ink">
              <span className="block text-4xl font-bold tabular-nums">{orders.filter((o) => b.of.includes(o.status)).length}</span>
              <span>{b.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {waiting > 0 && <p role="status" className="panel border-bad p-4 font-semibold">{waiting === 1 ? "1 delivery is ready but has no rider." : `${waiting} deliveries are ready but have no rider.`}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Open orders" note="Oldest first" className="xl:col-span-2">
          {orders.length ? (
            <ul className="divide-y divide-line">
              {orders.slice(0, 8).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:underline">
                    <strong className="tabular-nums">#{o.number}</strong>
                    <span className="min-w-0 flex-1 truncate">{o.customerName} · {typeLabel[o.type]}{o.assignments[0] ? ` · ${o.assignments[0].rider.name}` : ""}</span>
                    <span className="text-muted">{o.promisedAt ? `due ${timeOnly(o.promisedAt, s.timezone)}` : timeOnly(o.createdAt, s.timezone)}</span>
                    <StatusTag status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted">No open orders. New ones appear here with a bell.</p>}
          {orders.length > 8 && <Link href="/admin/orders" className="link mt-3 inline-block">See all {orders.length}</Link>}
        </Card>
        <div className="grid content-start gap-6">
          <Card title="Sold out">
            {soldOut.length ? <ul className="grid gap-2">{soldOut.slice(0, 8).map((p) => <li key={p.id}><Link className="link" href={`/admin/products/${p.id}`}>{p.name}</Link></li>)}</ul> : <p className="text-muted">Everything on the menu is available.</p>}
          </Card>
          <Card title="Running low">
            {low.length ? (
              <ul className="grid gap-2">{low.slice(0, 8).map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.name}</span><span className="tabular-nums">{Number(i.stock).toLocaleString("en", { maximumFractionDigits: 2 })} {i.unit}</span></li>)}</ul>
            ) : <p className="text-muted">All ingredients are above their warning level.</p>}
            <Link href="/admin/inventory" className="link mt-3 inline-block">Open inventory</Link>
          </Card>
        </div>
      </div>

      <h2 className="display text-2xl">Sales today</h2>
      <Stats items={[
        { label: "Sales", value: cash(now.revenue) },
        { label: "Orders", value: now.orders, note: now.cancelled ? `${now.cancelled} cancelled, not counted` : undefined },
        { label: "Average order", value: cash(now.average) },
        { label: "Discounts given", value: cash(now.discounts) },
      ]} />

      {trend && (
        <>
          <h2 className="display text-2xl">Last 14 days</h2>
          <Stats items={[
            { label: "Sales", value: cash(trend.revenue) },
            { label: "Orders", value: trend.orders },
            { label: "Average order", value: cash(trend.average) },
            { label: "Expenses", value: cash(trend.expenseTotal) },
          ]} />
          <Card title="Sales by day"><RevenueChart data={trend.byDay} currency={s.currency} /></Card>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Best sellers" note="By sales, with portions sold"><Ranked rows={trend.byProduct} currency={s.currency} /></Card>
            <Card title="Categories"><Ranked rows={trend.byCategory} currency={s.currency} /></Card>
            <Card title="Busiest hours" note="Orders placed, by hour of day"><HourChart data={trend.byHour} /></Card>
            <Card title="Delivery, pickup and dine in">
              <Ranked rows={trend.byType.map((r) => ({ ...r, name: typeLabel[r.name as keyof typeof typeLabel] ?? r.name }))} currency={s.currency} />
              <Link href="/admin/reports" className="link mt-5 inline-block">Open full reports</Link>
            </Card>
          </div>
        </>
      )}
      {!owner && <Link href="/admin/reports" className="link">Open today&apos;s full report</Link>}
    </div>
  );
}
