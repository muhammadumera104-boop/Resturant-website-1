import type { Metadata } from "next";
import Link from "next/link";
import { HourChart, RevenueChart } from "@/components/admin/charts";
import { Card, Ranked, Stats } from "@/components/admin/sales";
import { DemoNote, Head } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { money, paymentLabel, typeLabel } from "@/lib/format";
import { dayRange, salesReport, shiftDay, today } from "@/lib/reports";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Reports" };

const exportNames = { orders: "Orders", items: "Dishes sold", expenses: "Expenses", customers: "Customers" };

export default async function Reports({ searchParams }: PageProps<"/admin/reports">) {
  const user = await requirePage(["OWNER", "MANAGER"], "/admin/reports");
  const s = await getSettings();
  const owner = user.role === "OWNER";
  const query = await searchParams;
  const pick = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : undefined);
  const now = today(s.timezone);
  const from = pick(query.from) ?? (owner ? shiftDay(now, -29) : now);
  // Managers get the daily report only; the range is the owner's.
  const range = dayRange(from, owner ? (pick(query.to) ?? now) : from, s.timezone);
  const r = await salesReport(range, s.timezone);
  const cash = (n: number) => money(n, s.currency);
  const named = (rows: typeof r.byType, words: Record<string, string>) => rows.map((x) => ({ ...x, name: words[x.name] ?? x.name }));
  const quick = owner ? [["Today", now], ["7 days", shiftDay(now, -6)], ["30 days", shiftDay(now, -29)], ["90 days", shiftDay(now, -89)]] : [["Today", now], ["Yesterday", shiftDay(now, -1)]];

  return (
    <div className="grid gap-6">
      <Head title={owner ? "Reports" : "Daily report"} lead="Every order that was not cancelled, from the website and the counter." />
      <form className="panel flex flex-wrap items-end gap-4 p-4">
        <label className="grid gap-1"><span className="label">{owner ? "From" : "Day"}</span><input className="field" type="date" name="from" defaultValue={range.from} max={now} /></label>
        {owner && <label className="grid gap-1"><span className="label">To</span><input className="field" type="date" name="to" defaultValue={range.to} max={now} /></label>}
        <button className="btn">Show</button>
        <nav aria-label="Quick ranges" className="flex flex-wrap gap-x-4">
          {quick.map(([name, start]) => <Link key={name} className="link py-3" href={`?from=${start}&to=${owner ? now : start}`}>{name}</Link>)}
        </nav>
      </form>
      {r.hasDemo && <DemoNote />}

      <Stats items={[
        { label: "Sales", value: cash(r.revenue), note: "Tax and delivery included" },
        { label: "Orders", value: r.orders, note: r.cancelled ? `${r.cancelled} cancelled, not counted` : undefined },
        { label: "Average order", value: cash(r.average) },
        { label: "Customers with an account", value: r.customers },
        { label: `${s.taxLabel} collected`, value: cash(r.tax) },
        { label: "Delivery charges", value: cash(r.delivery) },
        { label: "Discounts given", value: cash(r.discounts) },
        ...(owner ? [{ label: "Left after expenses", value: cash(r.revenue - r.tax - r.expenseTotal), note: `${cash(r.expenseTotal)} expenses, tax taken out` }] : []),
      ]} />

      {range.days > 1 && <Card title="Sales by day"><RevenueChart data={r.byDay} currency={s.currency} /></Card>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Dishes" note="By sales, with portions sold"><Ranked rows={r.byProduct} currency={s.currency} take={15} /></Card>
        <Card title="Categories"><Ranked rows={r.byCategory} currency={s.currency} take={15} /></Card>
        <Card title="Busiest hours" note="Orders placed, by hour of day"><HourChart data={r.byHour} /></Card>
        <Card title="Delivery, pickup and dine in"><Ranked rows={named(r.byType, typeLabel)} currency={s.currency} /></Card>
        <Card title="How people paid"><Ranked rows={named(r.byPayment, paymentLabel)} currency={s.currency} /></Card>
        <Card title="Discount codes" note="Money taken off, with times used"><Ranked rows={r.byDiscount} currency={s.currency} empty="No discount was used in this period." /></Card>
        {owner && <Card title="Expenses"><Ranked rows={r.expenses.map((e) => ({ name: e.name, revenue: e.amount }))} currency={s.currency} empty="No expenses written down for this period." /></Card>}
        <Card title="Download as a spreadsheet" note="CSV files for the days shown above">
          <ul className="flex flex-wrap gap-3">
            {(Object.keys(exportNames) as (keyof typeof exportNames)[]).filter((t) => owner || t === "orders" || t === "items").map((t) => (
              <li key={t}><a className="btn btn-line" download href={`/api/admin/export?type=${t}&from=${range.from}&to=${range.to}`}>{exportNames[t]}</a></li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
