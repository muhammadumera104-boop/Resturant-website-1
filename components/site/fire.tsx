"use client";

import { Flame } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { money } from "@/lib/format";
import { defaultSelection, priceLine, type MenuProduct } from "@/lib/pricing";
import { AddDish } from "./add-dish";

const spice = (p: MenuProduct) => p.groups.find((g) => /spic/i.test(g.name));

/** A slider for the real "How spicy?" option; the flame behind it grows with the choice. */
export function Fire({ products, currency }: { products: MenuProduct[]; currency: string }) {
  const dishes = products.filter((p) => (spice(p)?.options.length ?? 0) > 1);
  const [index, setIndex] = useState(0);
  const [heat, setHeat] = useState(1);
  const dish = dishes[index];
  if (!dish) return null;

  const levels = spice(dish)!.options;
  const at = Math.min(heat, levels.length - 1);
  const level = levels[at];
  const start = defaultSelection(dish);
  const pick = { ...start, optionIds: [...start.optionIds.filter((id) => !levels.some((o) => o.id === id)), level.id] };
  const line = priceLine(dish, pick);
  const share = at / (levels.length - 1);

  return (
    <section aria-labelledby="fire" className="relative overflow-hidden bg-[var(--ink)] text-white">
      <Image src="/food/story-flame.jpg" alt="" fill sizes="100vw" className="object-cover transition-[filter,scale] duration-700"
        style={{ filter: `brightness(${0.3 + share * 0.6}) saturate(${0.6 + share * 0.7})`, scale: String(1 + share * 0.14) }} />
      <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/50 to-black/10" />
      <div className="wrap relative py-20 lg:py-28">
        <h2 id="fire" className="display text-5xl sm:text-7xl">How much fire?</h2>
        <div className="mt-6 flex max-w-2xl flex-wrap gap-2" role="group" aria-label="Choose a dish">
          {dishes.map((p, i) => (
            <button key={p.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}
              className={`min-h-11 rounded-md border border-white/60 px-4 font-semibold ${i === index ? "bg-white text-coal" : "bg-black/40"}`}>{p.name}</button>
          ))}
        </div>

        <div className="mt-8 max-w-md">
          <label htmlFor="heat" className="flex items-center gap-3">
            <span className="display text-4xl" aria-live="polite">{level.name}</span>
            <span aria-hidden="true" className="flex text-hot-accent">{Array.from({ length: at + 1 }, (_, i) => <Flame key={i} size={30} fill="currentColor" />)}</span>
            <span className="sr-only">Spice level for {dish.name}</span>
          </label>
          <input id="heat" type="range" min={0} max={levels.length - 1} step={1} value={at} aria-valuetext={level.name} onChange={(e) => setHeat(Number(e.target.value))} className="heat mt-4 w-full" />
          <div aria-hidden="true" className="mt-1 flex justify-between text-sm">{levels.map((o) => <span key={o.id}>{o.name}</span>)}</div>
        </div>

        {line.ok && (
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <span className="display text-4xl">{money(line.unitPrice, currency)}</span>
            <AddDish name={`${dish.name}, ${level.name}`} label="Add it like this" className="btn btn-glow"
              lines={[{ ...pick, slug: dish.slug, name: dish.name, image: dish.image ?? "", unitPrice: line.unitPrice, details: [...(line.variant ? [line.variant.name] : []), ...line.options.map((o) => o.name)] }]} />
          </div>
        )}
      </div>
    </section>
  );
}
