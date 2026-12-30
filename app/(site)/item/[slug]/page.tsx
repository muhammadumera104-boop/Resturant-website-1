import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Clock, Flame, Snowflake } from "lucide-react";
import { ItemOrder } from "@/components/site/item-order";
import { Price, ProductTile, tileGrid } from "@/components/site/product-tile";
import { startingPrice } from "@/lib/pricing";
import { getMenu } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getMenu()).products.find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await find((await params).slug);
  if (!product) return {};
  return { title: product.name, description: product.description, alternates: { canonical: `/item/${product.slug}` }, openGraph: { images: product.image ? [product.image] : [] } };
}

export default async function ItemPage({ params }: Props) {
  const { slug } = await params;
  const [menu, s] = await Promise.all([getMenu(), getSettings()]);
  const product = menu.products.find((p) => p.slug === slug);
  if (!product) notFound();
  const near = menu.products.filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id && p.available).slice(0, 4);
  const tone = product.temperature === "COLD" ? "bg-cold text-on-cold" : "bg-hot text-on-hot";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MenuItem", name: product.name, description: product.description,
    offers: { "@type": "Offer", price: startingPrice(product), priceCurrency: s.currency },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="wrap grid gap-8 py-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-10">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <nav aria-label="Breadcrumb" className="mb-4">
            <Link className="link" href="/menu">Menu</Link> <span aria-hidden>/</span> <Link className="link" href={`/menu/${product.categorySlug}`}>{product.categoryName}</Link>
          </nav>
          <div className={`overflow-hidden rounded-lg ${tone}`}>
            <div className="relative aspect-[4/3] bg-line">
              {product.image && <Image src={product.image} alt={product.alt} fill priority sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />}
            </div>
            <p className="flex flex-wrap gap-x-6 gap-y-1 px-5 py-4 font-semibold">
              <span className="flex items-center gap-2"><Clock size={18} aria-hidden /> Ready in about {product.prepMinutes} minutes</span>
              {product.temperature !== "COLD" && <span className="flex items-center gap-2"><Flame size={18} aria-hidden /> Served hot</span>}
              {product.temperature !== "HOT" && <span className="flex items-center gap-2"><Snowflake size={18} aria-hidden /> Served cold</span>}
            </p>
          </div>
          {product.images.length > 1 && (
            <ul className="mt-3 grid grid-cols-4 gap-3">
              {product.images.slice(1).map((image) => <li key={image.url} className="relative aspect-square overflow-hidden rounded-md bg-line"><Image src={image.url} alt={image.alt} fill sizes="150px" className="object-cover" /></li>)}
            </ul>
          )}
        </div>
        <div className="bg-steel">
          <h1 className="display text-4xl lg:text-5xl">{product.name}</h1>
          <p className="mt-3 text-xl"><Price product={product} currency={s.currency} /></p>
          <p className="mt-3 max-w-prose text-lg">{product.description}</p>
          {product.dietary.length > 0 && <p className="mt-3 flex gap-2">{product.dietary.map((d) => <span key={d} className="tag border border-ok text-ok">{d}</span>)}</p>}
          <div className="mt-7 bg-steel"><Suspense><ItemOrder product={product} currency={s.currency} /></Suspense></div>
        </div>
      </div>
      {near.length > 0 && (
        <section className="wrap pb-16 pt-6" aria-labelledby="near">
          <h2 id="near" className="display mb-5 text-2xl lg:text-3xl">More from {product.categoryName}</h2>
          <ul className={tileGrid}>{near.map((p) => <li key={p.id} className="contents"><ProductTile product={p} currency={s.currency} /></li>)}</ul>
        </section>
      )}
    </>
  );
}
