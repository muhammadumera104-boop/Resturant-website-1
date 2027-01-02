import { type CSSProperties, ViewTransition } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Clock, Flame, Snowflake } from "lucide-react";
import { ItemOrder } from "@/components/site/item-order";
import { Price, MenuGrid } from "@/components/site/product-tile";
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
  const others = menu.products.filter((p) => p.id !== product.id && p.available && p.image);
  const near = others.filter((p) => p.categorySlug === product.categorySlug).slice(0, 4);
  // From the other counter, one per category, so the plate gets a contrast.
  const pairs = others.filter((p, i) => p.categorySlug !== product.categorySlug && p.temperature === (product.temperature === "COLD" ? "HOT" : "COLD") && others.findIndex((o) => o.categorySlug === p.categorySlug) === i).slice(0, 4);
  const cold = product.temperature === "COLD";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MenuItem", name: product.name, description: product.description,
    offers: { "@type": "Offer", price: startingPrice(product), priceCurrency: s.currency },
  };
  return (
    <>
      <div className={`dish-room under-header relative isolate ${cold ? "bg-cold text-on-cold" : "bg-hot text-on-hot"}`}>
        {/* the light in the room comes from the dish: its own photo, blurred */}
        <div className="ambient" data-cold={cold || undefined} aria-hidden>{product.image && <Image src={product.image} alt="" fill sizes="64px" />}</div>
        <div className="dish-split">
        <div className="dish-scene" style={{ "--room": `var(--${cold ? "cold" : "hot"})`, "--long": Math.max(...product.name.split(" ").map((w) => w.length)) } as CSSProperties}>
          {product.image && <ViewTransition name={`photo-${product.id}`} share="morph" default="none"><Image src={product.image} alt={product.alt} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="scene-photo push-hero" /></ViewTransition>}
            <nav aria-label="Breadcrumb" style={{ viewTransitionName: "dish-crumb" }} className="wrap w-full self-start pt-4"><Link className="underline underline-offset-4" href="/menu">Menu</Link> <span aria-hidden>/</span> <Link className="underline underline-offset-4" href={`/menu/${product.categorySlug}`}>{product.categoryName}</Link></nav>
          <h1 style={{ viewTransitionName: "dish-name" }} className="display dish-name-big px-4 pt-32">{product.name}</h1>
          <span className={`near ${cold ? "near-lime" : "near-anise"} near-bl`} aria-hidden />
          <span className="near near-mint near-tr" aria-hidden />
        </div>
        <div className="wrap dish-details grid content-start gap-8 py-6">
          <div className="min-w-0">
            <p className="max-w-prose text-lg">{product.description}</p>
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1 font-semibold">
              <span className="flex items-center gap-2"><Clock size={18} aria-hidden /> Ready in about {product.prepMinutes} minutes</span>
              {product.temperature !== "COLD" && <span className="flex items-center gap-2"><Flame size={18} aria-hidden /> Served hot</span>}
              {product.temperature !== "HOT" && <span className="flex items-center gap-2"><Snowflake size={18} aria-hidden /> Served cold</span>}
            </p>
            {product.images.length > 1 && (
              <ul className="mt-4 grid grid-cols-4 gap-3">{product.images.slice(1).map((image) => <li key={image.url} className="relative aspect-square overflow-hidden rounded-md"><Image src={image.url} alt={image.alt} fill sizes="150px" className="object-cover" /></li>)}</ul>
            )}
          </div>
          <div className="min-w-0">
            <p className="mt-4 text-2xl"><Price product={product} currency={s.currency} /></p>
            {product.dietary.length > 0 && <p className="mt-4 flex gap-2">{product.dietary.map((d) => <span key={d} className="tag border border-current">{d}</span>)}</p>}
            <div className="mt-8 rounded-lg bg-paper p-4 text-ink shadow-[0_24px_60px_-30px_#000] sm:p-6"><Suspense><ItemOrder product={product} currency={s.currency} /></Suspense></div>
          </div>
        </div>
        </div>

        {near.length > 0 && (
          <section className="wrap pb-16 pt-8 lg:pb-24" aria-labelledby="near">
            <h2 id="near" className="display mb-6 text-3xl lg:text-4xl">More from {product.categoryName}</h2>
            <ul className="related" data-count={near.length}>
              {near.map((p) => (
                <li key={p.id}>
                  <Link href={`/item/${p.slug}`} className="group relative block h-full overflow-hidden rounded-md">
                    <Image src={p.image!} alt="" fill sizes="(min-width: 1024px) 620px, 100vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
                    <span className="related-name"><span className="display text-xl lg:text-2xl">{p.name}</span><Price product={p} currency={s.currency} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {pairs.length > 0 && (
        <section className="wrap py-16" aria-labelledby="pairs">
          <h2 id="pairs" className="display mb-6 text-3xl lg:text-4xl">{cold ? "Something hot beside it" : "Something cold beside it"}</h2>
          <MenuGrid products={pairs} currency={s.currency} />
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
