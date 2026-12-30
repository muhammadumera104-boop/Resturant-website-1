import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/site/band";
import { OfferCard } from "@/components/site/offer";
import { ProductTile, tileGrid } from "@/components/site/product-tile";
import { getMenu } from "@/lib/menu";
import { publicOffers } from "@/lib/public";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Offers", description: "Current codes and dishes with a lower price.", alternates: { canonical: "/offers" } };

export default async function OffersPage() {
  const [s, menu] = await Promise.all([getSettings(), getMenu()]);
  const offers = await publicOffers(s.currency, s.timezone);
  const reduced = menu.products.filter((p) => p.discountedPrice !== null && p.available);
  return (
    <>
      <Band photo="chicken-karahi" title="Offers" lead="Copy a code, paste it in the cart. One code per order." />
      <div className="wrap grid gap-14 py-10 lg:py-16">
        <section>
          <h2 className="mb-5 text-2xl font-bold">Codes</h2>
          {offers.length ? <div className="border-b border-line">{offers.map((o) => <OfferCard key={o.code} offer={o} />)}</div> : <p>No codes are running right now. <Link className="link" href="/menu">The menu</Link> is still open.</p>}
        </section>
        {reduced.length > 0 && <section><h2 className="mb-5 text-2xl font-bold">Lower price today</h2><ul className={tileGrid}>{reduced.map((p) => <li key={p.id} className="contents"><ProductTile product={p} currency={s.currency} /></li>)}</ul></section>}
      </div>
    </>
  );
}
