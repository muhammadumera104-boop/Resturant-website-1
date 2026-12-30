import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AddDish } from "./add-dish";
import type { ThaliDish } from "./thali";

/** A thick drip hanging from the top of a section, in the current text colour. */
export function Drip({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 120" preserveAspectRatio="none" className={`pointer-events-none block h-14 w-full sm:h-24 ${className}`}>
      <path fill="currentColor" d="M0 0H1200V38C1180 38 1176 70 1158 70S1140 34 1112 34 1090 104 1066 104 1044 40 1010 40 982 58 962 58 940 30 900 30 872 88 846 88 822 36 780 36 752 118 724 118 700 44 664 44 640 64 616 64 594 32 552 32 524 96 498 96 474 38 436 38 410 74 386 74 362 30 320 30 294 112 266 112 244 42 206 42 182 60 158 60 136 34 98 34 74 90 50 90 26 40 0 40Z" />
    </svg>
  );
}

/** Two strips of dish names running past each other. */
export function Marquee({ hot, cold }: { hot: string[]; cold: string[] }) {
  const strip = (names: string[], look: string, back: boolean) => (
    <div className={`marquee ${look}`} data-back={back}>
      {[0, 1].map((copy) => (
        <p key={copy} className="display flex shrink-0 items-center text-2xl whitespace-nowrap sm:text-3xl">
          {names.map((n) => <span key={n} className="px-5 after:ml-10 after:inline-block after:size-3 after:rounded-full after:bg-current">{n}</span>)}
        </p>
      ))}
    </div>
  );
  return (
    <div aria-hidden="true" className="overflow-hidden py-6">
      {strip(hot, "bg-hot text-on-hot -rotate-1", false)}
      {strip(cold, "bg-cold text-on-cold rotate-1 -mt-1", true)}
    </div>
  );
}

/** The biryani photo in four strips that slide into one plate as you scroll. */
export function OneBite({ dish }: { dish: ThaliDish }) {
  return (
    <section aria-labelledby="bite" className="relative overflow-hidden bg-ink text-white">
      <div className="bite relative h-[78svh] min-h-120">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bite-strip absolute inset-0" style={{ "--from": i % 2 ? "-60%" : "60%", clipPath: `inset(0 ${75 - i * 25}% 0 ${i * 25}%)` } as CSSProperties}>
            <Image src={dish.image} alt={i ? "" : dish.name} fill sizes="100vw" className="object-cover" />
          </div>
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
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

const cards = ["bg-hot-accent text-on-hot-accent", "bg-hot text-on-hot", "bg-cold-accent text-on-cold-accent", "bg-paper text-ink", "bg-ink text-white", "bg-[#F7D9E3] text-ink"];

/** Numbered drink cards, each leaning its own way. */
export function DrinksRow({ dishes }: { dishes: ThaliDish[] }) {
  if (!dishes.length) return null;
  return (
    <section aria-labelledby="drinks" className="overflow-hidden bg-cold text-on-cold">
      <div className="wrap py-16 lg:py-24">
        <h2 id="drinks" className="display text-4xl sm:text-6xl">Ice in every glass</h2>
        <ul className="no-bar -mx-5 mt-6 flex snap-x gap-4 overflow-x-auto px-8 py-8 lg:mx-0 lg:px-2">
          {dishes.map((d, i) => (
            <li key={d.slug} className={`tilt-card w-60 shrink-0 snap-center rounded-3xl p-3 pb-4 ${cards[i % cards.length]}`} style={{ "--tilt": `${[-4, 3, -2, 5, -3, 2][i % 6]}deg` } as CSSProperties}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                <Image src={d.image} alt={d.name} fill sizes="240px" className="object-cover" />
                <span aria-hidden="true" className="display absolute top-2 left-3 text-5xl text-white drop-shadow-lg">{i + 1}</span>
              </div>
              <h3 className="mt-3 text-xl font-bold"><Link href={`/item/${d.slug}`} className="hover:underline">{d.name}</Link></h3>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-lg font-semibold">{d.price}</span>
                <AddDish lines={[d]} name={d.name} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-current px-4 font-semibold" />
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
            <Link href={m.href} className="mood group relative block aspect-[3/4] overflow-hidden rounded-2xl text-white">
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
