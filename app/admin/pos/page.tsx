import Link from "next/link";
import { Pos } from "@/components/admin/pos";
import { Head } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { getMenu } from "@/lib/menu";
import { getSettings, getZones, orderTypes } from "@/lib/settings";

export const metadata = { title: "Counter" };

export default async function PosPage() {
  const user = await requirePage(["OWNER", "MANAGER"], "/admin/pos");
  const [menu, settings, zones] = await Promise.all([getMenu(), getSettings(), getZones()]);
  return (
    <>
      <Head title="Counter"><Link className="btn btn-line" href="/admin/orders?view=all">Order history</Link></Head>
      <Pos products={menu.products} categories={menu.categories.map(({ name, slug }) => ({ name, slug }))} zones={zones} types={orderTypes(settings)} currency={settings.currency}
        maxDiscount={user.role === "OWNER" ? null : settings.managerMaxDiscountPct} />
    </>
  );
}
