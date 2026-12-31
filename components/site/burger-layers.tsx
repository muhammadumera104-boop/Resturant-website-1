"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AddDish } from "./add-dish";
import type { ThaliDish } from "./thali";

/** Top to bottom. `open` and `shut` are [left, top] on a stage 700 units wide and 1420 tall. */
const layers = [
  { name: "Toasted sesame bun", file: "bun", w: 675, h: 164, open: [16, 0], shut: [16, 355] },
  { name: "Lettuce and red onion", file: "greens", w: 675, h: 309, open: [6, 122], shut: [6, 410] },
  { name: "White sauce", file: "sauce", w: 675, h: 137, open: [46, 352], shut: [46, 470] },
  { name: "Tomato", file: "tomato", w: 675, h: 221, open: [46, 456], shut: [46, 495] },
  { name: "Cheese and ketchup", file: "cheese", w: 675, h: 275, open: [11, 622], shut: [11, 530] },
  { name: "Beef patty", file: "patty-2", w: 410, h: 260, open: [92, 812], shut: [86, 590] },
  { name: "Second patty, lettuce, bun", file: "patty", w: 675, h: 407, open: [11, 1012], shut: [11, 660] },
];

const at = ([x, y]: number[]) => `translate(${x / 7}cqw, ${y / 7}cqw)`;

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
    }, { threshold: 0.35 });
    seen.observe(stage.current);
    return () => seen.disconnect();
  }, []);

  return (
    <section aria-labelledby="layers" className="overflow-hidden bg-hot text-on-hot">
      <div className="wrap grid items-center gap-6 py-16 lg:grid-cols-[1fr_1.3fr] lg:py-20">
        <div>
          <h2 id="layers" className="display text-5xl sm:text-7xl">Seven layers</h2>
          <p className="mt-4 max-w-md text-lg">Two beef patties, melted cheese, tomato and red onion, stacked to order between a toasted bun.</p>
          <ol className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1 font-semibold sm:max-w-md">
            {layers.map((l, i) => <li key={l.name} className="flex"><span className="w-6 shrink-0 opacity-70">{i + 1}</span>{l.name}</li>)}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="display text-4xl">{burger.price}</span>
            <AddDish lines={[burger]} name={burger.name} label="Add to cart" className="btn btn-glow" />
            <Link href={`/item/${burger.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Change it</Link>
          </div>
        </div>

        <div ref={stage}>
          <button type="button" aria-pressed={open} onClick={() => setOpen(!open)} aria-label={open ? "Close the burger" : "Open the burger into layers"}
            className="burger relative mx-auto block aspect-[700/1420] w-[74%] max-w-[23rem]" data-open={open}>
            {layers.map((l, i) => (
              <span key={l.name} className="burger-layer" style={{ "--i": i, width: `${l.w / 7}%`, zIndex: layers.length - i, transform: at(open ? l.open : l.shut) } as CSSProperties}>
                <Image src={`/burger/${l.file}.webp`} alt="" width={l.w} height={l.h} className="h-auto w-full" />
              </span>
            ))}
            <span className="burger-whole"><Image src="/cut/smash-burger.webp" alt="" width={993} height={726} className="h-auto w-full" /></span>
          </button>
          <p aria-hidden="true" className="mt-6 text-center font-semibold">{open ? "Tap to close it" : "Tap to open it"}</p>
        </div>
      </div>
    </section>
  );
}
