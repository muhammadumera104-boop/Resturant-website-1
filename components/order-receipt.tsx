import { Totals } from "@/components/totals";
import type { Prisma } from "@/generated/prisma/client";
import { dateTime, money, paymentLabel, typeLabel } from "@/lib/format";
import type { Settings } from "@/lib/settings";

export const orderParts = { items: { include: { modifiers: true } }, payment: true, events: { orderBy: { createdAt: "asc" } } } satisfies Prisma.OrderInclude;
export type FullOrder = Prisma.OrderGetPayload<{ include: typeof orderParts }>;

/** One receipt for the customer's order page, the staff order page and the printer. */
export function OrderReceipt({ order, s, full }: { order: FullOrder; s: Settings; full?: boolean }) {
  const pay = order.payment;
  const sums = { subtotal: +order.subtotal, discountTotal: +order.discountTotal, taxTotal: +order.taxTotal, deliveryFee: +order.deliveryFee, total: +order.total };
  return (
    <div className="receipt">
      {full && <div className="mb-3 text-center"><p className="display text-2xl">{s.name}</p><p>{s.address}</p><p>{s.phone}</p></div>}
      <div className="flex justify-between gap-4 font-bold"><p>Order #{order.number}</p><p>{typeLabel[order.type]}{order.tableNo && `, table ${order.tableNo}`}</p></div>
      <p>{dateTime(order.createdAt, s.timezone)}</p>
      {full && <p>{order.customerName}{order.customerPhone && `, ${order.customerPhone}`}</p>}
      {full && order.addressLine && <p>{order.addressLine}{order.zoneName && `, ${order.zoneName}`}</p>}
      <hr />
      <ul className="grid gap-2">
        {order.items.map((item) => {
          const details = [item.variantName, ...item.modifiers.map((m) => m.optionName)].filter(Boolean);
          return (
            <li key={item.id} className="flex justify-between gap-4">
              <span>{item.quantity} × {item.productName}{details.length > 0 && <span className="block text-[.95rem] text-muted">{details.join(", ")}</span>}{item.note && <span className="block text-[.95rem] font-semibold">Note: {item.note}</span>}</span>
              <span>{money(+item.lineTotal, s.currency)}</span>
            </li>
          );
        })}
      </ul>
      <hr />
      <Totals totals={sums} currency={s.currency} taxLabel={s.taxLabel} taxRate={+order.taxRate} discountLabel={order.discountLabel} delivery={order.type === "DELIVERY"} />
      {pay && <><hr /><p className="flex justify-between gap-4"><span>{paymentLabel[pay.method]}</span><span className="font-bold">{pay.status === "PAID" ? "Paid" : pay.status === "PENDING" ? "Not paid yet" : pay.status === "REFUNDED" ? "Refunded" : "Cancelled"}</span></p>
        {pay.tendered !== null && <p className="flex justify-between gap-4"><span>Cash {money(+pay.tendered, s.currency)}</span><span>Change {money(+(pay.changeGiven ?? 0), s.currency)}</span></p>}</>}
      {full && s.receiptFooter && <><hr /><p className="text-center">{s.receiptFooter}</p></>}
    </div>
  );
}
