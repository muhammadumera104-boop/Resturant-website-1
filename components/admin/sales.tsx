import type { ReactNode } from "react";
import { money } from "@/lib/format";

export function Card({ title, note, children, className = "" }: { title: string; note?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`panel p-5 ${className}`}>
      <h2 className="text-lg font-bold">{title}</h2>
      {note && <p className="hint">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Stats({ items }: { items: { label: string; value: string | number; note?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="panel p-4">
          <dt className="text-muted">{i.label}</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums">{i.value}</dd>
          {i.note && <dd className="hint">{i.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Ranked list with a bar behind the share; the numbers are always printed, so it needs no separate table. */
export function Ranked({ rows, currency, empty = "No sales in this period.", take = 8 }: { rows: { name: string; orders?: number; revenue: number }[]; currency: string; empty?: string; take?: number }) {
  if (!rows.length) return <p className="text-muted">{empty}</p>;
  const shown = rows.slice(0, take);
  const top = Math.max(...shown.map((r) => r.revenue), 1);
  return (
    <ul className="grid gap-3">
      {shown.map((r) => (
        <li key={r.name}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate">{r.name}{r.orders !== undefined && <span className="text-muted"> × {r.orders}</span>}</span>
            <span className="shrink-0 font-semibold tabular-nums">{money(r.revenue, currency)}</span>
          </div>
          <div className="mt-1 h-2 rounded-r bg-steel" aria-hidden>
            <div className="h-full rounded-r bg-cold" style={{ width: `${Math.max(1, (r.revenue / top) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
