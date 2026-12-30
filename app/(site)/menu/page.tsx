import type { Metadata } from "next";
import { MenuBrowser } from "@/components/site/counter";
import { getMenu } from "@/lib/menu";
import { getSettings } from "@/lib/settings";
import { getTemp } from "@/lib/temp";

export const metadata: Metadata = { title: "Menu", description: "Karahi, tikka, nashta, chai, lassi, shakes and kulfi. Every price, size and choice.", alternates: { canonical: "/menu" } };

export default async function MenuPage() {
  const [s, menu, temp] = await Promise.all([getSettings(), getMenu(), getTemp()]);
  return <><h1 className="sr-only">Menu</h1><MenuBrowser menu={menu} initial={temp} currency={s.currency} /></>;
}
