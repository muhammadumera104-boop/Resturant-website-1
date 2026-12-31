"use client";
import { Check, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { money } from "@/lib/format";
import { addLine } from "./cart";
import { TempSwitch, useTemp, type Temp } from "./temp-switch";
import { Thali, type ThaliDish } from "./thali";

const ROOM = 7;

/** Tap a dish and its bowl flies onto the thali. The thali keeps its bowls when the counter is switched. */
export function ApniThali({ initial, dishes, currency }: { initial: Temp; dishes: Record<Temp, ThaliDish[]>; currency: string }) {
  const temp = useTemp(initial);
  const thali = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<ThaliDish[]>([]);
  const [added, setAdded] = useState(false);
  const total = picked.reduce((sum, d) => sum + d.unitPrice, 0);
  const full = picked.length >= ROOM;

  function toggle(dish: ThaliDish, e?: MouseEvent<HTMLButtonElement>) {
    setAdded(false);
    if (picked.some((d) => d.slug === dish.slug)) return setPicked(picked.filter((d) => d.slug !== dish.slug));
    if (full) return;
    const from = e?.currentTarget.querySelector("img")?.getBoundingClientRect();
    flushSync(() => setPicked([...picked, dish]));
    const bowl = thali.current?.querySelector(`[data-dish="${dish.slug}"]`);
    if (!from || !bowl || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = bowl.getBoundingClientRect();
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    bowl.animate([
      { transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})` },
      { transform: `translate(${x * 0.45}px, ${y * 0.45 - 70}px) scale(1.35)`, offset: 0.55 },
      { transform: "none" },
    ], { duration: 650, easing: "cubic-bezier(.3, .7, .3, 1)" });
  }

  return (
    <section id="apni-thali" aria-labelledby="apni-thali-title" className="world scroll-mt-16 overflow-hidden bg-world py-14 text-on-world lg:py-20">
      <div className="wrap grid items-center gap-x-14 gap-y-7 lg:grid-cols-2">
        <div className="lg:col-start-2 lg:row-start-1 lg:self-end">
          <h2 id="apni-thali-title" className="display text-4xl sm:text-6xl">Apni thali banao</h2>
          <p className="mt-3 max-w-md text-lg font-medium">Tap a dish to put it on the thali, tap again to take it off. Mix both counters if you like.</p>
        </div>
        <Thali ref={thali} dishes={picked} lap={36} onPick={(i) => toggle(picked[i])}
          className="z-10 mx-auto w-full max-w-80 sm:max-w-md lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-xl">
          <span className="display text-2xl sm:text-4xl">{picked.length ? money(total, currency) : "Khaali thali"}</span>
          <span className="text-sm font-semibold sm:text-base">{picked.length ? `${picked.length} of ${ROOM} bowls` : "Pick your first dish"}</span>
        </Thali>
        <div className="min-w-0 lg:col-start-2 lg:row-start-2 lg:self-start">
          <TempSwitch initial={initial} />
          <ul className="no-bar -mx-5 mt-4 flex gap-3 overflow-x-auto px-5 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {dishes[temp].map((dish) => {
              const on = picked.some((d) => d.slug === dish.slug);
              return (
                <li key={dish.slug} className="w-28 shrink-0 lg:w-auto">
                  <button type="button" aria-pressed={on} disabled={full && !on} onClick={(e) => toggle(dish, e)} className="group block w-full text-left disabled:opacity-45">
                    <span className="relative block aspect-square w-full">
                      <span data-dish={dish.slug} className={`absolute inset-0 overflow-hidden rounded-full transition-[opacity,scale] ${on ? "scale-90 opacity-40" : "group-hover:scale-105"}`}><Image src={dish.image} alt="" fill sizes="200px" className="object-cover" /></span>
                      <span className="absolute bottom-0 right-0 grid size-8 place-items-center rounded-full bg-glow text-on-glow">
                        {on ? <Check aria-hidden="true" size={18} /> : <Plus aria-hidden="true" size={18} />}
                      </span>
                    </span>
                    <span className="mt-2 block font-bold leading-tight">{dish.name}</span>
                    <span className="block text-sm font-medium">{[dish.price, ...dish.details].join(", ")}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" className="btn btn-glow min-h-13! text-lg" disabled={!picked.length}
              onClick={() => { picked.forEach(({ price: _, ...line }) => addLine(line)); setPicked([]); setAdded(true); }}>
              <ShoppingBag aria-hidden="true" size={20} />
              {picked.length ? `Add thali to cart, ${money(total, currency)}` : "Add thali to cart"}
            </button>
            <p role="status" className="font-semibold">
              {added ? <>Your thali is in the cart. <Link href="/cart" className="link">Open cart</Link></> : full ? "The thali is full." : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
