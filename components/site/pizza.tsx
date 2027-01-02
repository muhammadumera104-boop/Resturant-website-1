"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/format";
import { defaultSelection, priceLine, type MenuProduct } from "@/lib/pricing";
import { AddDish } from "./add-dish";

const grounds = ["bg-hot text-on-hot", "bg-steel text-ink"];
const sizes = [0.72, 0.86, 1];

/** One big pizza on the table. Changing it rolls the old one away; the size buttons change the real size on screen. */
export function PizzaTable({ products, currency }: { products: MenuProduct[]; currency: string }) {
  const pizzas = products.filter((p) => p.variants.length > 0);
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState(1);
  const pizza = pizzas[index];
  if (!pizza) return null;

  const variants = pizza.variants.filter((v) => v.available);
  const at = Math.min(size, variants.length - 1);
  const variant = variants[at];
  const pick = { ...defaultSelection(pizza), variantId: variant?.id ?? null };
  const line = priceLine(pizza, pick);
  if (!line.ok) return null;
  const details = [...(line.variant ? [line.variant.name] : []), ...line.options.map((o) => o.name)];

  return (
    <section aria-labelledby="pizza" className={`overflow-hidden transition-colors duration-500 ${grounds[index % grounds.length]}`}>
      <div className="wrap grid items-center gap-8 py-16 lg:grid-cols-[1fr_1.15fr] lg:py-20">
        <div className="relative z-10">
          <h2 id="pizza" className="display text-5xl sm:text-7xl" aria-live="polite">{pizza.name}</h2>
          <p className="mt-4 max-w-md text-lg">{pizza.description}</p>

          <fieldset className="mt-6">
            <legend className="font-semibold">Size</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {variants.map((v, i) => (
                <button key={v.id} type="button" aria-pressed={i === at} onClick={() => setSize(i)}
                  className={`min-h-12 rounded-md border border-current/50 px-5 font-semibold ${i === at ? "bg-white text-coal" : ""}`}>{v.name}</button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="display text-4xl" aria-live="polite">{money(line.unitPrice, currency)}</span>
            <AddDish name={pizza.name} label="Add to cart" className="btn btn-glow"
              lines={[{ ...pick, slug: pizza.slug, name: pizza.name, image: pizza.image ?? "", details, unitPrice: line.unitPrice }]} />
            <Link href={`/item/${pizza.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Crust and toppings</Link>
          </div>

          <div className="mt-8 flex gap-3" role="group" aria-label="Choose a pizza">
            {pizzas.map((p, i) => (
              <button key={p.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} aria-label={p.name}
                className={`relative size-20 rounded-full transition-transform ${i === index ? "ring-2 ring-white" : "opacity-80 hover:scale-105"}`}>
                <Image src={`/cut/${p.slug}.webp`} alt="" fill sizes="80px" className="object-contain" />
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-xl lg:-mr-10 lg:w-[112%] lg:max-w-none">
          <Image src="/cut/board.webp" alt="" fill sizes="(min-width: 1024px) 50vw, 92vw" className="object-contain drop-shadow-2xl" />
          <div className="size-full transition-transform duration-500" style={{ transform: `scale(${0.86 * (sizes[at] ?? 1)})` }}>
            <div key={pizza.id} className="pizza-roll relative size-full">
              <div className="pizza-spin relative size-full">
                <Image src={`/cut/${pizza.slug}.webp`} alt={pizza.alt || pizza.name} fill sizes="(min-width: 1024px) 50vw, 92vw" className="object-contain drop-shadow-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
