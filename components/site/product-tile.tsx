"use client";
import { Check, Clock, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, ViewTransition, type CSSProperties } from "react";
import { money } from "@/lib/format";
import { defaultSelection, priceLine, startingPrice, type MenuProduct } from "@/lib/pricing";
import { addLine } from "./cart";
import { rowSpans } from "@/lib/row-spans";

/** Which counter the dish comes from, shown as a thin edge under its photo. */
const edge = { HOT: "border-hot-accent", COLD: "border-cold-accent", BOTH: "border-line" };

export function Price({ product, currency }: { product: MenuProduct; currency: string }) {
  const many = product.variants.length > 1;
  const cut = product.discountedPrice !== null ? product.basePrice - product.discountedPrice : 0;
  const now = startingPrice(product);
  return (
    <span className="tabular-nums">
      {many && <span className="font-medium">from </span>}
      <strong className="whitespace-nowrap">{money(now, currency)}</strong>
      {cut > 0 && <> <s className="whitespace-nowrap opacity-75"><span className="sr-only">was </span>{money(now + cut, currency)}</s></>}
    </span>
  );
}

export function ProductTile({ product, currency, priority = false, wide = false, morph = true }: { product: MenuProduct; currency: string; priority?: boolean; wide?: boolean; morph?: boolean }) {
  const [added, setAdded] = useState(false);
  const simple = product.groups.length === 0 && product.variants.length < 2;
  const add = () => {
    const selection = defaultSelection(product);
    const line = priceLine(product, selection);
    addLine({ ...selection, slug: product.slug, name: product.name, image: product.image ?? "", details: line.variant ? [line.variant.name] : [], unitPrice: line.unitPrice });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  const photo = (
      <div className={`tile-photo overflow-hidden border-b-2 bg-line ${edge[product.temperature]}`}>
        {product.image && <Image src={product.image} alt={product.alt} fill priority={priority} sizes={wide ? "(min-width: 768px) 640px, 100vw" : "(min-width: 1024px) 400px, (min-width: 768px) 33vw, 50vw"}
          className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${product.available ? "" : "grayscale"}`} />}
        {!product.available ? <span className="tag absolute left-2 top-2 bg-coal text-white">Sold out today</span>
          : product.seasonal && <span className="tag absolute left-2 top-2 bg-white! text-coal!">Seasonal</span>}
      </div>
  );

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md bg-paper text-ink shadow-[0_18px_40px_-24px_#000]">
      {morph ? <ViewTransition name={`photo-${product.id}`} share="morph" default="none">{photo}</ViewTransition> : photo}
      <div className="flex flex-col p-3 sm:p-4">
        <h3 className="text-lg font-bold leading-snug"><Link href={`/item/${product.slug}`} className="after:absolute after:inset-0">{product.name}</Link></h3>
        <p className="mt-1 hidden text-[.95rem] leading-snug text-muted sm:line-clamp-2">{product.description}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-snug">
            <Price product={product} currency={currency} />
            <span className="mt-0.5 flex items-center gap-1 text-sm"><Clock size={14} aria-hidden />{product.prepMinutes} min</span>
          </div>
          {product.available && (simple ? (
            <button type="button" onClick={add} aria-label={`Add ${product.name} to cart`} className="icon-btn relative z-10 bg-glow text-on-glow hover:bg-white hover:text-coal">
              {added ? <Check size={20} /> : <Plus size={20} />}
            </button>
          ) : <span aria-hidden className="icon-btn bg-glow text-on-glow"><Plus size={20} /></span>)}
        </div>
      </div>
      <span role="status" className="sr-only">{added ? `${product.name} added to cart` : ""}</span>
    </article>
  );
}

/** Dishes in rows that are always full. With `feature` the first dish is shown large. */
export function MenuGrid({ products, currency, feature = false, morph = true }: { products: MenuProduct[]; currency: string; feature?: boolean; morph?: boolean }) {
  const spans = rowSpans(products.length, feature);
  const large = products.length > 2 && spans[0] !== spans[1];
  return (
    <ul className="menu-grid" data-feature={large || undefined}>
      {products.map((p, i) => <li key={p.id} className="rise" style={{ "--span": spans[i] } as CSSProperties}>
        <ProductTile product={p} currency={currency} wide={spans[i] > 4} morph={morph} />
      </li>)}
    </ul>
  );
}
