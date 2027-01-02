"use client";

import { Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useState, type CSSProperties } from "react";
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
    <section aria-labelledby="pile" className="pile-set bg-steel">
      <div className="wrap py-16 lg:py-24">
        <h2 id="pile" className="display text-4xl sm:text-5xl">Pile it up</h2>
        <p className="mt-3 max-w-xl text-muted">Put what you want on the scale. The needle shows the bill, so you can stop where your pocket does.</p>

        <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.1fr_1fr_.9fr]">
          <ul className="grid grid-cols-3 gap-2 sm:gap-3">
            {dishes.map((dish) => (
              <li key={dish.slug} className="relative">
                <button type="button" onClick={() => add(dish.slug)} className="block w-full text-left transition-transform active:scale-95">
                  <span className="pile-pick relative block aspect-square rounded-md">
                    <Image src={`/cut/${dish.slug}.webp`} alt="" fill sizes="(min-width: 1024px) 12vw, 32vw" className="object-contain p-[9%]" />
                    <span className="absolute right-1.5 bottom-1.5 grid size-8 place-items-center rounded-full bg-glow text-on-glow"><Plus aria-hidden size={18} /></span>
                  </span>
                  <span className="sr-only">Add </span>
                  <span className="mt-1.5 block text-sm leading-tight font-semibold sm:text-base">{dish.name}</span>
                  <span className="text-sm text-muted">{dish.price}</span>
                </button>
                {count(dish.slug) > 0 && (
                  <button type="button" onClick={() => drop(dish.slug)} aria-label={`Take one ${dish.name} off, ${count(dish.slug)} on the scale`}
                    className="absolute top-1.5 left-1.5 flex h-9 items-center gap-1 rounded-full bg-coal px-3 font-semibold text-white">
                    <Minus aria-hidden size={14} />{count(dish.slug)}
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div aria-hidden="true" className="mx-auto w-full max-w-80">
            <div className="flex min-h-28 flex-wrap-reverse items-end justify-center gap-y-0 px-6">
              {pile.slice(0, 14).map((slug, i) => (
                <span key={i} data-dish={slug} className="pile-in relative -mx-2 -mb-5 size-20" style={{ "--tilt": `${((i * 37) % 21) - 10}deg` } as CSSProperties}>
                  <Image src={`/cut/${slug}.webp`} alt="" fill sizes="80px" className="object-contain object-bottom" />
                </span>
              ))}
            </div>
            <div className="relative -mt-1 aspect-[732/936] drop-shadow-2xl">
              <Image src="/cut/scale-body.webp" alt="" fill sizes="320px" />
              <div key={pile.length} className={`absolute inset-0 ${pile.length ? "scale-dip" : ""}`}><Image src="/cut/scale-pan.webp" alt="" fill sizes="320px" /></div>
              <svg viewBox="0 0 200 200" className="absolute left-[51.2%] top-[49.2%] w-[86%] -translate-x-1/2 -translate-y-1/2">
                <defs>
                  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0d79a" /><stop offset=".3" stopColor="#a57a34" /><stop offset=".55" stopColor="#e3c27a" /><stop offset="1" stopColor="#6d4c1b" /></linearGradient>
                  <linearGradient id="glass" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".4" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /></linearGradient>
                </defs>
                {Array.from({ length: 26 }, (_, i) => (
                  <line key={i} x1="100" y1="14" x2="100" y2={i % 5 ? 20 : 26} stroke="#191817" strokeWidth={i % 5 ? .8 : 1.8} transform={`rotate(${angle(i * 200)} 100 100)`} />
                ))}
                {marks.map((m) => {
                  const a = ((angle(m) - 90) * Math.PI) / 180;
                  return <text key={m} x={(100 + 62 * Math.cos(a)).toFixed(1)} y={(105 + 62 * Math.sin(a)).toFixed(1)} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#191817">{m}</text>;
                })}
                <text x="100" y="152" textAnchor="middle" fontSize="12" fill="#5b5650">{currency === "PKR" ? "Rs" : currency}</text>
                <g className="needle" style={{ transform: `rotate(${angle(total)}deg)` }}>
                  <path d="M100 22 L102.4 116 L97.6 116 Z" fill="#8c2a18" />
                </g>
                <circle cx="100" cy="100" r="7" fill="url(#brass)" />
                <circle cx="100" cy="100" r="96" fill="url(#glass)" />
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
