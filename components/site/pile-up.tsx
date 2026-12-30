"use client";

import { Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { money } from "@/lib/format";
import { AddDish } from "./add-dish";
import type { ThaliDish } from "./thali";

const full = 5000;
const marks = [0, 1000, 2000, 3000, 4000, 5000];
/** The dial runs from -135° (Rs 0) to 135° (full). */
const angle = (total: number) => Math.min(total / full, 1) * 270 - 135;

/** Dishes go on a shop scale; its needle shows the money, not a made-up weight. */
export function PileUp({ dishes, currency }: { dishes: ThaliDish[]; currency: string }) {
  const [pile, setPile] = useState<string[]>([]);
  if (dishes.length < 3) return null;

  const count = (slug: string) => pile.filter((s) => s === slug).length;
  const chosen = dishes.filter((d) => count(d.slug)).map((d) => ({ ...d, quantity: count(d.slug) }));
  const total = chosen.reduce((sum, d) => sum + d.unitPrice * d.quantity, 0);
  const add = (slug: string) => count(slug) < 20 && setPile([...pile, slug]);
  const drop = (slug: string) => setPile(pile.toSpliced(pile.lastIndexOf(slug), 1));

  return (
    <section aria-labelledby="pile" className="bg-paper">
      <div className="wrap py-16 lg:py-24">
        <h2 id="pile" className="display text-4xl sm:text-5xl">Pile it up</h2>
        <p className="mt-3 max-w-xl text-muted">Put what you want on the scale. The needle shows the bill, so you can stop where your pocket does.</p>

        <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.1fr_1fr_.9fr]">
          <ul className="grid grid-cols-3 gap-2 sm:gap-3">
            {dishes.map((dish) => (
              <li key={dish.slug} className="relative">
                <button type="button" onClick={() => add(dish.slug)} className="block w-full text-left transition-transform active:scale-95">
                  <span className="relative block aspect-square overflow-hidden rounded-xl">
                    <Image src={dish.image} alt="" fill sizes="(min-width: 1024px) 12vw, 32vw" className="object-cover" />
                    <span className="absolute right-1.5 bottom-1.5 grid size-8 place-items-center rounded-full bg-paper text-ink"><Plus aria-hidden size={18} /></span>
                  </span>
                  <span className="sr-only">Add </span>
                  <span className="mt-1.5 block text-sm leading-tight font-semibold sm:text-base">{dish.name}</span>
                  <span className="text-sm text-muted">{dish.price}</span>
                </button>
                {count(dish.slug) > 0 && (
                  <button type="button" onClick={() => drop(dish.slug)} aria-label={`Take one ${dish.name} off, ${count(dish.slug)} on the scale`}
                    className="absolute top-1.5 left-1.5 flex h-9 items-center gap-1 rounded-full bg-ink px-3 font-semibold text-white">
                    <Minus aria-hidden size={14} />{count(dish.slug)}
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div aria-hidden="true" className="mx-auto w-full max-w-80">
            <div className="flex min-h-28 flex-wrap-reverse items-end justify-center gap-y-0 px-6">
              {pile.slice(0, 14).map((slug, i) => (
                <span key={i} className="pile-in relative -mx-1.5 -mb-3 size-16 overflow-hidden rounded-full border-4 border-steel bg-steel shadow-md">
                  <Image src={dishes.find((d) => d.slug === slug)!.image} alt="" fill sizes="64px" className="object-cover" />
                </span>
              ))}
            </div>
            <div key={pile.length} className={pile.length ? "scale-dip" : ""}>
              <div className="relative h-5 rounded-b-[2rem] rounded-t-md bg-linear-to-b from-[#dfe5e3] to-[#9aa5a2]" />
              <div className="mx-auto h-4 w-16 bg-[#7d8885]" />
            </div>
            <div className="rounded-t-[3rem] rounded-b-2xl bg-hot p-5">
              <svg viewBox="0 0 200 200" className="w-full">
                <circle cx="100" cy="100" r="98" fill="#fff" />
                {Array.from({ length: 26 }, (_, i) => (
                  <line key={i} x1="100" y1="8" x2="100" y2={i % 5 ? 15 : 22} stroke="var(--ink)" strokeWidth={i % 5 ? 1.5 : 3} transform={`rotate(${angle(i * 200)} 100 100)`} />
                ))}
                {marks.map((m) => {
                  const a = ((angle(m) - 90) * Math.PI) / 180;
                  return <text key={m} x={(100 + 66 * Math.cos(a)).toFixed(1)} y={(105 + 66 * Math.sin(a)).toFixed(1)} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">{m}</text>;
                })}
                <text x="100" y="152" textAnchor="middle" fontSize="12" fill="#5b5650">{currency === "PKR" ? "Rs" : currency}</text>
                <g className="needle" style={{ transform: `rotate(${angle(total)}deg)` }}>
                  <path d="M100 26 L105 108 L95 108 Z" fill="var(--hot)" />
                </g>
                <circle cx="100" cy="100" r="9" fill="var(--ink)" />
              </svg>
            </div>
          </div>

          <div className="receipt self-start bg-white p-5 pb-9 lg:self-end">
            <h3 className="text-lg font-bold">On the scale</h3>
            {chosen.length === 0 ? (
              <p className="mt-2 text-muted">Nothing yet. Tap a dish to put it on.</p>
            ) : (
              <ul className="mt-2 grid gap-1">
                {chosen.map((d) => (
                  <li key={d.slug} className="flex justify-between gap-3"><span>{d.quantity} × {d.name}</span><span>{money(d.unitPrice * d.quantity, currency)}</span></li>
                ))}
              </ul>
            )}
            <hr className="my-4" />
            <p className="flex justify-between text-2xl font-bold" aria-live="polite"><span>Total</span><span>{money(total, currency)}</span></p>
            <AddDish lines={chosen} label="Add it all to the cart" name="" className="btn mt-4 w-full" />
            {pile.length > 0 && <button type="button" className="link mt-3 min-h-11" onClick={() => setPile([])}>Clear the scale</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
