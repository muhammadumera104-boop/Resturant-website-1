import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { AutoRefresh } from "@/components/auto-refresh";
import { OrderReceipt, orderParts } from "@/components/order-receipt";
import { FeedbackForm } from "@/components/site/feedback-form";
import { OrderAgain } from "@/components/site/order-again";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { statusLabel, timeOnly } from "@/lib/format";
import { getMenu } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const steps = {
  DELIVERY: ["NEW", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "COMPLETED"],
  PICKUP: ["NEW", "CONFIRMED", "PREPARING", "READY", "COMPLETED"],
  DINE_IN: ["NEW", "CONFIRMED", "PREPARING", "READY", "COMPLETED"],
} as const;

const say: Record<string, string> = {
  NEW: "The kitchen has your order and will confirm it soon.",
  CONFIRMED: "Confirmed. Cooking starts next.",
  PREPARING: "It is on the stove right now.",
  READY: "Cooked and packed.",
  OUT_FOR_DELIVERY: "Your rider has it and is on the way.",
  COMPLETED: "All done. Thank you for eating with us.",
  CANCELLED: "This order was cancelled.",
};

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const [{ id }, { placed }] = await Promise.all([params, searchParams]);
  const user = await requirePage(["CUSTOMER"], `/orders/${id}`);
  const [order, s, menu] = await Promise.all([
    db.order.findFirst({
      where: { id, customerId: user.id },
      include: { ...orderParts, feedback: true, assignments: { where: { status: { not: "CANCELLED" } }, include: { rider: { select: { name: true, phone: true } } }, orderBy: { assignedAt: "desc" }, take: 1 } },
    }),
    getSettings(),
    getMenu(),
  ]);
  if (!order) notFound();
  const cancelled = order.status === "CANCELLED";
  const live = !cancelled && order.status !== "COMPLETED";
  const path = steps[order.type] as readonly string[];
  const now = path.indexOf(order.status);
  const packed = now >= path.indexOf("READY");
  const at = (status: string) => order.events.findLast((e) => e.status === status)?.createdAt;
  // Dishes that left the menu are dropped; the cart reports anything else that changed.
  const again = order.items.flatMap((item) => {
    const product = menu.products.find((p) => p.id === item.productId);
    return product ? [{
      productId: product.id, variantId: item.variantId, optionIds: item.modifiers.flatMap((m) => m.optionId ?? []), quantity: item.quantity, note: item.note ?? undefined,
      slug: product.slug, name: product.name, image: product.image ?? "", unitPrice: +item.unitPrice,
      details: [item.variantName, ...item.modifiers.map((m) => m.optionName)].filter((d) => d !== null),
    }] : [];
  });
  const rider = order.assignments[0]?.rider;

  return (
    <>
      {live && <AutoRefresh seconds={10} />}
      <div className={cancelled ? "bg-steel" : "world bg-world text-on-world"}>
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-8 lg:py-12">
          <div>
            <p className="font-semibold">{placed && live ? "Order placed" : `Order #${order.number}`}</p>
            <h1 className="display mt-1 text-4xl lg:text-6xl">{placed && live ? `#${order.number} is in` : statusLabel[order.status]}</h1>
            <p className="mt-3 text-lg" aria-live="polite">{say[order.status]}{cancelled && order.cancelReason ? ` Reason: ${order.cancelReason}` : ""}</p>
          </div>
          {live && order.promisedAt && (
            <p className="text-right max-sm:text-left"><span className="block font-semibold">{order.type === "DELIVERY" ? "At your door around" : "Ready around"}</span><span className="display text-4xl lg:text-5xl">{timeOnly(order.promisedAt, s.timezone)}</span></p>
          )}
        </div>
      </div>
      <div className="wrap grid items-start gap-10 py-10 lg:grid-cols-[1fr_24rem]">
        <div className="grid gap-8">
          {!cancelled && (
            <section aria-labelledby="track">
              <h2 id="track" className="mb-4 text-2xl font-bold">Where it is</h2>
              <ol>
                {path.map((step, i) => {
                  const time = at(step);
                  return (
                    <li key={step} aria-current={i === now ? "step" : undefined} className="grid grid-cols-[2rem_1fr_auto] items-start gap-3">
                      <span aria-hidden className="grid h-full justify-items-center">
                        <span className={`mt-1 size-5 rounded-full border-2 ${i <= now ? "border-world bg-world" : "border-line bg-paper"}`} />
                        {i < path.length - 1 && <span className={`min-h-8 w-0.5 grow ${i < now ? "bg-world" : "bg-line"}`} />}
                      </span>
                      <span className={`pb-5 text-lg ${i === now ? "font-bold" : i > now ? "text-muted" : ""}`}>
                        {order.type !== "DELIVERY" && step === "READY" ? (order.type === "PICKUP" ? "Ready to collect" : "Ready to serve") : statusLabel[step as keyof typeof statusLabel]}
                      </span>
                      <span className="tabular-nums text-muted">{i <= now && time ? timeOnly(time, s.timezone) : ""}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
          {!cancelled && (
            <section aria-labelledby="packing" className="receipt p-6 pb-9">
              <h2 id="packing" className="mb-4 text-2xl font-bold">{packed ? "Packed and checked" : "Packing list"}</h2>
              <ul className="grid gap-3">
                {order.items.map((i) => (
                  <li key={i.id} className="flex items-start gap-3">
                    <span aria-hidden="true" className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded border-2 border-ink ${packed ? "bg-ok text-white" : ""}`}>{packed && <Check size={16} strokeWidth={3} />}</span>
                    <span><span className="font-semibold">{i.quantity} × {i.productName}</span>{i.modifiers.length > 0 && <span className="block text-sm text-muted">{i.modifiers.map((m) => m.optionName).join(", ")}</span>}</span>
                  </li>
                ))}
              </ul>
              {packed && <p className="stamp stamp-in mt-5 w-fit">#{order.number}</p>}
            </section>
          )}
          {order.type === "DELIVERY" && live && (
            <section className="panel p-5">
              <h2 className="text-xl font-bold">Delivery</h2>
              <p className="mt-1">{order.addressLine}{order.zoneName ? `, ${order.zoneName}` : ""}</p>
              {order.instructions && <p className="hint">{order.instructions}</p>}
              <p className="mt-3">{rider ? <>Rider: <strong>{rider.name}</strong>{order.status === "OUT_FOR_DELIVERY" && rider.phone && <> · <a className="link" href={`tel:${rider.phone.replace(/[^\d+]/g, "")}`}>Call rider</a></>}</> : "A rider is assigned once the food is nearly ready."}</p>
            </section>
          )}
          {order.status === "COMPLETED" && (order.feedback ? <p className="panel p-5">You gave this order {order.feedback.rating} out of 5. Thank you.</p> : <FeedbackForm orderId={order.id} />)}
          <div className="flex flex-wrap items-start gap-3">
            {!live && again.length > 0 && <OrderAgain lines={again} />}
            <Link className="btn btn-line" href={`/receipt/${order.id}`}>Print receipt</Link>
            <Link className="btn btn-line" href="/account/orders">All my orders</Link>
            {order.status === "NEW" && <ActionButton url={`/api/orders/${order.id}/cancel`} className="btn btn-bad" confirm={`Cancel order #${order.number}? This cannot be undone.`}>Cancel order</ActionButton>}
          </div>
          {live && <p className="hint">Something wrong? Call <a className="link" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>{s.phone}</a> and give order number {order.number}.</p>}
        </div>
        <OrderReceipt order={order} s={s} />
      </div>
    </>
  );
}
