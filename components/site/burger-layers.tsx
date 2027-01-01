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
  const scene = useRef<HTMLElement>(null);

  // Scroll is the camera: the burger comes closer, then opens into its layers.
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let past = false;
    const read = () => {
      frame = 0;
      const now = still.matches;
      const box = el.getBoundingClientRect();
      const run = box.height - innerHeight;
      const p = now || run <= 0 ? 0 : Math.min(1, Math.max(0, -box.top / run));
      el.style.setProperty("--p", p.toFixed(3));
      const next = now || p > 0.42;
      if (next !== past) setOpen((past = next));
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);

  return (
    <section ref={scene} aria-labelledby="layers" className="scene bg-hot text-on-hot" data-open={open}>
      <div className="scene-stage">
        <Image src="/food/smash-burger.jpg" alt="" fill sizes="128px" className="scene-back" />
        <h2 id="layers" className="display scene-name">{burger.name}</h2>

        <div className="burger-place">
          <button type="button" aria-pressed={open} onClick={() => setOpen(!open)} aria-label={open ? "Close the burger" : "Open the burger into layers"} className="burger relative block size-full" data-open={open}>
            {layers.map((l, i) => (
              <span key={l.name} className="burger-layer" style={{ "--i": i, width: `${l.w / 7}%`, zIndex: layers.length - i, transform: at(open ? l.open : l.shut) } as CSSProperties}>
                <Image src={`/burger/${l.file}.webp`} alt="" width={l.w} height={l.h} className="h-auto w-full" />
              </span>
            ))}
            <span className="burger-whole"><Image src="/burger/whole.webp" alt="" width={709} height={686} className="h-auto w-full" /></span>
          </button>
          <ol className="burger-labels">
            {layers.map((l, i) => {
              const from = (l.open[0] + l.w * 0.94) / 7;
              return <li key={l.name} style={{ "--i": i, top: `${(l.open[1] + l.h / 2) / 14.2}%`, left: `${from}%`, "--line": `${112 - from}cqw` } as CSSProperties}>{l.name}</li>;
            })}
          </ol>
        </div>

        <span className="near near-anise near-bl" aria-hidden="true" />
        <span className="near near-mint near-tr" aria-hidden="true" />

        <div className="wrap pointer-events-none absolute inset-0 z-[4] flex flex-col justify-between py-5 sm:py-8">
          <div className="scene-note max-w-[22rem]">
            <p className="display text-4xl sm:text-6xl">Seven layers</p>
            <p className="mt-2 hidden sm:block">Two beef patties, melted cheese, tomato and red onion, stacked to order between a toasted bun.</p>
          </div>
          <div className="pointer-events-auto flex w-fit flex-wrap items-center gap-x-4 gap-y-2">
            <span className="display text-4xl">{burger.price}</span>
            <AddDish lines={[burger]} name={burger.name} label="Add to cart" className="btn btn-glow" />
            <Link href={`/item/${burger.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Change it</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
