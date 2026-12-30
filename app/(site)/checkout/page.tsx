import type { Metadata } from "next";
import { CheckoutForm } from "@/components/site/checkout-form";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings, getZones, orderTypes } from "@/lib/settings";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await requirePage(["CUSTOMER"], "/checkout");
  const [s, zones, saved] = await Promise.all([getSettings(), getZones(), db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { label: "asc" }] })]);
  return (
    <div className="wrap py-8 lg:py-12">
      <h1 className="display mb-6 text-4xl lg:text-6xl">Checkout</h1>
      <CheckoutForm types={orderTypes(s)} zones={zones} currency={s.currency} user={{ name: user.name, phone: user.phone ?? "" }}
        saved={saved.map((a) => ({ id: a.id, label: a.label, line: [a.line1, a.line2].filter(Boolean).join(", "), zoneId: a.zoneId, instructions: a.instructions ?? "", isDefault: a.isDefault }))} />
    </div>
  );
}
