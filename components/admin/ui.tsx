import type { OrderStatus, OrderType } from "@/generated/prisma/client";
import { statusLabel, typeLabel } from "@/lib/format";

export function Head({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-extrabold">{title}</h1>{lead && <p className="mt-1 max-w-2xl text-muted">{lead}</p>}</div>
      {children && <div className="no-print flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

const tone: Record<OrderStatus, string> = {
  NEW: "bg-hot text-on-hot", CONFIRMED: "bg-hot-accent text-on-hot-accent", PREPARING: "bg-hot-accent text-on-hot-accent", READY: "bg-ok text-white",
  OUT_FOR_DELIVERY: "bg-cold-accent text-on-cold-accent", COMPLETED: "bg-steel text-ink", CANCELLED: "bg-steel text-bad",
};
export const StatusTag = ({ status }: { status: OrderStatus }) => <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-bold ${tone[status]}`}>{statusLabel[status]}</span>;
export const TypeTag = ({ type }: { type: OrderType }) => <span className="tag">{typeLabel[type]}</span>;

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="panel p-8 text-center text-muted">{children}</p>;

/** Wide tables scroll inside their own box, never the page. */
export const TableBox = ({ children, label }: { children: React.ReactNode; label: string }) => <div className="panel relative overflow-x-auto" tabIndex={0} role="region" aria-label={label}><table className="table">{children}</table></div>;

export const DemoNote = () => <p className="mb-5 rounded-md border border-line bg-paper px-4 py-3">These figures include <strong>demo orders</strong> made for testing. Run <code>npm run db:demo -- clear</code> to remove them.</p>;
