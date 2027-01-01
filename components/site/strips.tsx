import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AddDish } from "./add-dish";
import type { ThaliDish } from "./thali";

/** Two quiet lines of dish names running past each other. */
export function Marquee({ hot, cold }: { hot: string[]; cold: string[] }) {
  const strip = (names: string[], look: string, back: boolean) => (
    <div className={`marquee ${look}`} data-back={back}>
      {[0, 1].map((copy) => (
        <p key={copy} className="display flex shrink-0 items-center text-xl whitespace-nowrap sm:text-2xl">
          {names.map((n) => <span key={n} className="px-5 after:ml-10 after:inline-block after:h-4 after:w-px after:bg-current after:opacity-40">{n}</span>)}
        </p>
      ))}
    </div>
  );
  return (
    <div aria-hidden="true" className="overflow-hidden border-b border-line py-4 text-muted">
      {strip(hot, "", false)}
      {strip(cold, "", true)}
    </div>
  );
}

/** The biryani photo in four strips that slide into one plate as you scroll. */
export function OneBite({ dish }: { dish: ThaliDish }) {
  return (
    <section aria-labelledby="bite" className="relative overflow-clip bg-ink text-white">
      <div className="bite relative h-[78svh] min-h-120">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bite-strip absolute inset-0" style={{ "--from": i % 2 ? "-60%" : "60%", clipPath: `inset(0 ${75 - i * 25}% 0 ${i * 25}%)` } as CSSProperties}>
            <Image src={dish.image} alt={i ? "" : dish.name} fill sizes="100vw" className="push object-cover" />
          </div>
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
        <span className="near near-mint near-tr" aria-hidden />
        <div className="wrap absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-5 pb-10">
          <div>
            <h2 id="bite" className="display text-5xl sm:text-7xl">One bite of this</h2>
            <p className="mt-2 text-lg">{dish.name}, {dish.price}</p>
          </div>
          <AddDish lines={[dish]} name={dish.name} label="Add to cart" className="btn btn-glow" />
        </div>
      </div>
    </section>
  );
}

/** Drinks as tall photos on slate. */
export function DrinksRow({ dishes }: { dishes: ThaliDish[] }) {
  if (!dishes.length) return null;
  return (
    <section aria-labelledby="drinks" className="overflow-hidden bg-cold text-on-cold">
      <div className="wrap py-16 lg:py-24">
        <h2 id="drinks" className="display text-4xl sm:text-6xl">Ice in every glass</h2>
        <ul className="no-bar relative -mx-5 mt-8 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 lg:mx-0 lg:scroll-px-0 lg:px-0">
          {dishes.map((d) => (
            <li key={d.slug} className="w-64 shrink-0 snap-start sm:w-72">
              <div className="relative aspect-[4/5] overflow-hidden rounded-md">
                <Image src={d.image} alt={d.name} fill sizes="288px" className="object-cover" />
              </div>
              <h3 className="display mt-4 text-2xl"><Link href={`/item/${d.slug}`} className="hover:underline">{d.name}</Link></h3>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-lg">{d.price}</span>
                <AddDish lines={[d]} name={d.name} className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-current/50 px-4 font-semibold hover:border-current" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const moods = [
  { when: "Subah", what: "Halwa puri and doodh patti", href: "/menu/nashta", image: "/food/halwa-puri.jpg" },
  { when: "Dopahar", what: "Karahi straight off the flame", href: "/menu/karahi-handi", image: "/food/chicken-karahi.jpg" },
  { when: "Shaam", what: "Chai, samosay, no hurry", href: "/chai", image: "/food/masala-chai.jpg" },
  { when: "Raat", what: "Something cold before home", href: "/menu/ice-cream", image: "/food/scoops.jpg" },
];

export function Moods() {
  return (
    <section aria-labelledby="moods" className="wrap py-16 lg:py-24">
      <h2 id="moods" className="display text-4xl sm:text-5xl">Every hour has a mood</h2>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {moods.map((m) => (
          <li key={m.when}>
            <Link href={m.href} className="mood group relative block aspect-[3/4] overflow-hidden rounded-md text-white">
              <Image src={m.image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-linear-to-t from-black/85 to-transparent to-65%" />
              <span className="absolute inset-x-0 bottom-0 p-4"><span className="display block text-2xl sm:text-4xl">{m.when}</span><span className="text-sm sm:text-base">{m.what}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
