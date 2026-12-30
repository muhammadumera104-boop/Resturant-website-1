"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money } from "@/lib/format";

const RED = "#C4125A";
const BLUE = "#00A396";
const axis = { fontSize: 13, fill: "#52605A" };
const short = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const box = { border: "1px solid #D3DDCF", borderRadius: 6, fontSize: 14, color: "#14211C" };

const dayName = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const hourName = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;

export function RevenueChart({ data, currency }: { data: { day: string; orders: number; revenue: number }[]; currency: string }) {
  return (
    <figure>
      <div className="h-64" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#E3EADF" />
            <XAxis dataKey="day" tickFormatter={dayName} tick={axis} tickLine={false} axisLine={false} minTickGap={28} />
            <YAxis tickFormatter={(v: number) => short.format(v)} tick={axis} tickLine={false} axisLine={false} width={48} />
            <Tooltip
              contentStyle={box}
              itemStyle={{ color: "#14211C" }}
              labelFormatter={(day) => dayName(String(day))}
              formatter={(value, _name, item) => [`${money(Number(value), currency)} from ${item.payload.orders} orders`, "Sales"]}
            />
            <Area dataKey="revenue" type="linear" stroke={RED} strokeWidth={2} fill={RED} fillOpacity={0.1} dot={data.length < 2} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <Numbers head={["Day", "Orders", "Sales"]} rows={data.map((d) => [dayName(d.day), d.orders, money(d.revenue, currency)])} />
    </figure>
  );
}

export function HourChart({ data }: { data: { hour: number; orders: number }[] }) {
  return (
    <figure>
      <div className="h-56" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap={2} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#E3EADF" />
            <XAxis dataKey="hour" tickFormatter={hourName} tick={axis} tickLine={false} axisLine={false} interval={3} />
            <YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} width={36} />
            <Tooltip contentStyle={box} itemStyle={{ color: "#14211C" }} cursor={{ fill: "#14211C0d" }} labelFormatter={(h) => hourName(Number(h))} formatter={(v) => [String(v), "Orders"]} />
            <Bar dataKey="orders" fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Numbers head={["Hour", "Orders"]} rows={data.filter((d) => d.orders).map((d) => [hourName(d.hour), d.orders])} />
    </figure>
  );
}

function Numbers({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mt-2">
      <summary className="link cursor-pointer py-2">Show the numbers</summary>
      <div className="max-h-72 overflow-auto" tabIndex={0} role="region" aria-label="Chart numbers">
        <table className="table">
          <thead><tr>{head.map((h, i) => <th key={h} scope="col" className={i ? "num" : ""}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i ? "num" : ""}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
