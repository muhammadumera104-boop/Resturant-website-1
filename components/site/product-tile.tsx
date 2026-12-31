"use client";
import { Check, Clock, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/format";
import { defaultSelection, priceLine, startingPrice, type MenuProduct } from "@/lib/pricing";
import { addLine } from "./cart";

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
      {cut > 0 && <> <s className="opacity-75"><span className="sr-only">was </span>{money(now + cut, currency)}</s></>}
    </span>
  );
}

export function ProductTile({ product, currency, priority = false }: { product: MenuProduct; currency: string; priority?: boolean }) {
  const [added, setAdded] = useState(false);
  const simple = product.groups.length === 0 && product.variants.length < 2;
  const add = () => {
    const selection = defaultSelection(product);
    const line = priceLine(product, selection);
    addLine({ ...selection, slug: product.slug, name: product.name, image: product.image ?? "", details: line.variant ? [line.variant.name] : [], unitPrice: line.unitPrice });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-md bg-white text-ink shadow-[0_1px_2px_rgb(25_24_23/.08),0_12px_28px_-18px_rgb(25_24_23/.45)]">
      <div className={`relative aspect-[4/3] overflow-hidden border-b-2 bg-line ${edge[product.temperature]}`}>
        {product.image && <Image src={product.image} alt={product.alt} fill priority={priority} sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
          className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${product.available ? "" : "grayscale"}`} />}
        {!product.available ? <span className="tag absolute left-2 top-2 bg-ink text-white">Sold out today</span>
          : product.seasonal && <span className="tag absolute left-2 top-2 bg-white">Seasonal</span>}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="text-lg font-bold leading-snug"><Link href={`/item/${product.slug}`} className="after:absolute after:inset-0">{product.name}</Link></h3>
        <p className="mt-1 hidden text-[.95rem] leading-snug text-muted sm:line-clamp-2">{product.description}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-snug">
            <Price product={product} currency={currency} />
            <span className="mt-0.5 flex items-center gap-1 text-sm"><Clock size={14} aria-hidden />{product.prepMinutes} min</span>
          </div>
          {product.available && (simple ? (
            <button type="button" onClick={add} aria-label={`Add ${product.name} to cart`} className="icon-btn relative z-10 bg-ink text-white hover:bg-hot-accent hover:text-on-hot-accent">
              {added ? <Check size={20} /> : <Plus size={20} />}
            </button>
          ) : <span aria-hidden className="icon-btn bg-ink text-white"><Plus size={20} /></span>)}
        </div>
      </div>
      <span role="status" className="sr-only">{added ? `${product.name} added to cart` : ""}</span>
    </article>
  );
}

export const tileGrid = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";
