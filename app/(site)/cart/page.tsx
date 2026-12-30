import type { Metadata } from "next";
import { CartView } from "@/components/site/cart-view";
import { getSettings, getZones, orderTypes } from "@/lib/settings";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default async function CartPage() {
  const [s, zones] = await Promise.all([getSettings(), getZones()]);
  return <div className="wrap py-8 lg:py-12"><h1 className="display mb-6 text-4xl lg:text-6xl">Your cart</h1><CartView types={orderTypes(s)} zones={zones} currency={s.currency} /></div>;
}
