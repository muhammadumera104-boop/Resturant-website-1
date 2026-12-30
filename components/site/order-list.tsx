import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { dateTime, money, statusLabel, typeLabel } from "@/lib/format";

type Row = Prisma.OrderGetPayload<{ include: { items: { select: { productName: true; quantity: true } } } }>;

export function OrderList({ orders, currency, timezone }: { orders: Row[]; currency: string; timezone: string }) {
  return (
    <ul className="grid gap-3">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/orders/${o.id}`} className="panel grid gap-1 p-4 hover:border-ink sm:grid-cols-[1fr_auto] sm:items-center">
            <span><strong>#{o.number}</strong> · {typeLabel[o.type]} · {dateTime(o.createdAt, timezone)}<span className="mt-1 block text-muted">{o.items.map((i) => `${i.quantity} × ${i.productName}`).join(", ")}</span></span>
            <span className="flex items-center gap-4 sm:justify-end"><span className="tag">{statusLabel[o.status]}</span><strong className="tabular-nums">{money(Number(o.total), currency)}</strong></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
