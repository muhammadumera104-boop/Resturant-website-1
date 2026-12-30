import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderReceipt, orderParts } from "@/components/order-receipt";
import { PrintButton } from "@/components/print-button";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Receipt", robots: { index: false } };

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requirePage(["CUSTOMER", "MANAGER", "OWNER"], `/receipt/${id}`);
  const customer = user.role === "CUSTOMER";
  const [order, s] = await Promise.all([db.order.findFirst({ where: { id, ...(customer && { customerId: user.id }) }, include: orderParts }), getSettings()]);
  if (!order) notFound();
  return (
    <div className="mx-auto w-full max-w-md px-5 py-8 print:p-0">
      <h1 className="sr-only">Receipt for order #{order.number}</h1>
      <OrderReceipt order={order} s={s} full />
      <div className="no-print mt-5 flex flex-wrap gap-3"><PrintButton /><Link className="btn btn-line" href={customer ? `/orders/${id}` : `/admin/orders/${id}`}>Back to the order</Link></div>
    </div>
  );
}
