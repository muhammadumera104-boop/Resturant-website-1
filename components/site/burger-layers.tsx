"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AddDish } from "./add-dish";
import type { ThaliDish } from "./thali";

/** Each layer is the same photo cut along its own edge (percent of the picture). */
const layers = [
  { name: "Toasted bun", at: 24, cut: "0 0,100% 0,100% 38%,86% 38%,82% 27%,77% 24%,45% 25%,19% 31%,18% 38%,8% 44%,4% 52%,0 52%" },
  { name: "Pickles", at: 31, cut: "17% 31%,45% 25.5%,77% 24%,78% 31%,62% 32%,45% 33.5%,32% 37%,19% 38.5%" },
  { name: "Cheese and sauce", at: 40, cut: "8% 45%,15% 40%,20% 38%,32% 36%,45% 32%,60% 32%,77% 30%,84% 35%,85% 41%,80% 47%,66% 44%,55% 48%,40% 50%,36% 52%,30% 48%,20% 47%,14% 42%" },
  { name: "Beef patty", at: 55, cut: "5% 47%,15% 42%,20% 47%,33% 48%,50% 49.5%,65% 44%,80% 47%,85% 39%,92% 42%,92% 52%,88% 58%,80% 61%,70% 63%,60% 62%,45% 65%,25% 66%,10% 63%,5% 62%" },
  { name: "More cheese", at: 67, cut: "1% 70%,5% 62%,15% 60%,25% 66%,45% 65%,60% 61%,70% 63%,82% 57%,95% 54%,95% 66%,88% 70%,75% 70%,66% 76%,62% 79%,55% 78%,45% 72%,38% 77%,33% 76%,28% 69%,17% 67%,5% 68%" },
  { name: "Second patty", at: 75, cut: "0 69%,5% 68%,17% 67%,28% 69%,33% 76%,38% 77%,45% 72%,55% 78%,62% 79%,66% 76%,75% 70%,88% 70%,100% 66%,100% 80%,0 80%" },
  { name: "Bottom bun", at: 90, cut: "0 79%,100% 79%,100% 100%,0 100%" },
];

/** The smash burger opens into its seven layers when it comes into view, and shuts again on a tap. */
export function BurgerLayers({ burger }: { burger: ThaliDish }) {
  const [open, setOpen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stage.current) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setOpen(true);
      seen.disconnect();
    }, { threshold: 0.6 });
    seen.observe(stage.current);
    return () => seen.disconnect();
  }, []);

  return (
    <section aria-labelledby="layers" className="overflow-hidden bg-hot-accent text-on-hot-accent">
      <div className="wrap grid items-center gap-6 py-16 lg:grid-cols-[1fr_1.3fr] lg:py-20">
        <div>
          <h2 id="layers" className="display text-5xl sm:text-7xl">Seven layers</h2>
          <p className="mt-4 max-w-md text-lg">Two thin beef patties pressed flat until the edges lace, with cheese between and on top.</p>
          <ol className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1 font-semibold sm:max-w-md">
            {layers.map((l, i) => <li key={l.name}><span className="inline-block w-6 opacity-70">{i + 1}</span>{l.name}</li>)}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="display text-4xl">{burger.price}</span>
            <AddDish lines={[burger]} name={burger.name} label="Add to cart" className="btn" />
            <Link href={`/item/${burger.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Change it</Link>
          </div>
        </div>

        <div ref={stage} className="relative py-[18%] sm:py-[14%]">
          <span aria-hidden="true" className="display pointer-events-none absolute inset-0 grid place-items-center text-[42vw] leading-none opacity-15 lg:text-[24vw]">7</span>
          <button type="button" aria-pressed={open} onClick={() => setOpen(!open)} aria-label={open ? "Close the burger" : "Open the burger into layers"}
            className="burger relative mx-auto block aspect-[993/726] w-[72%] max-w-lg" data-open={open}>
            {layers.map((l, i) => (
              <span key={l.name} className="burger-layer absolute inset-0" style={{ "--n": i - 3, zIndex: layers.length - i } as CSSProperties}>
                <Image src="/cut/smash-burger.webp" alt="" fill sizes="(min-width: 1024px) 512px, 72vw" className="object-contain" style={{ clipPath: `polygon(${l.cut})` }} />
              </span>
            ))}
          </button>
          <p aria-hidden="true" className="relative mt-[16%] text-center text-sm font-semibold sm:mt-[12%]">{open ? "Tap to close it" : "Tap to open it"}</p>
        </div>
      </div>
    </section>
  );
}
