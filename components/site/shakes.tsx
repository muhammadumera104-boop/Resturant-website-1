"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { money } from "@/lib/format";
import { defaultSelection, priceLine, type MenuProduct } from "@/lib/pricing";
import { AddDish } from "./add-dish";

const looks: Record<string, { word: string; bg: string; cut?: boolean }> = {
  "chocolate-shake": { word: "Chocolate", bg: "#2A1710", cut: true },
  "strawberry-shake": { word: "Strawberry", bg: "#3A1420", cut: true },
  "cookie-shake": { word: "Cookie", bg: "#3B2A18" },
  "your-shake": { word: "Yours", bg: "#1E2A22" },
};

/** The whole section takes the colour of the shake you point at. */
export function Shakes({ products, currency }: { products: MenuProduct[]; currency: string }) {
  const shakes = products.filter((p) => looks[p.slug] && p.image);
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const shake = shakes[index];
  if (!shake) return null;

  const look = looks[shake.slug];
  const variants = shake.variants.filter((v) => v.available);
  const start = defaultSelection(shake);
  // Sizes share their names across shakes, so the choice stays when the flavour changes.
  const variant = variants.find((v) => v.name === size) ?? variants.find((v) => v.id === start.variantId) ?? variants[0];
  const pick = { ...start, variantId: variant?.id ?? null };
  const line = priceLine(shake, pick);
  const mix = shakes.find((p) => p.slug === "your-shake");
  const parts = mix?.groups.flatMap((g) => g.options) ?? [];

  return (
    <div style={{ "--shake": look.bg } as CSSProperties}>
      <section aria-labelledby="shakes" className="shake-bg relative overflow-hidden">
        <div className="wrap relative grid gap-6 py-14 lg:min-h-[46rem] lg:grid-cols-[1fr_1.2fr_1fr] lg:items-center lg:py-16">
          <div>
            <h2 id="shakes" className="text-lg font-semibold">From the shake counter</h2>
            <p className="display mt-2 text-4xl sm:text-5xl" aria-live="polite">{shake.name}</p>
            <p className="mt-3 max-w-sm">{shake.description}</p>
          </div>

          <div className="relative mx-auto h-105 w-full max-w-md sm:h-130 lg:h-150">
            <div key={shake.slug} className="shake-in absolute inset-0">
              {look.cut
                ? <Image src={`/cut/${shake.slug}.webp`} alt={shake.alt || shake.name} fill sizes="(min-width: 1024px) 420px, 80vw" className="object-contain drop-shadow-2xl" />
                : <div className="relative mx-auto h-full w-[62%] overflow-hidden rounded-md"><Image src={shake.image!} alt={shake.alt || shake.name} fill sizes="320px" className="object-cover" /></div>}
            </div>
          </div>

          <div className="lg:justify-self-end">
            <ul className="hidden gap-1 lg:grid">
              {shakes.map((p, i) => (
                <li key={p.id}><button type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className={`display min-h-12 text-left text-2xl transition-opacity ${i === index ? "" : "opacity-60 hover:opacity-100"}`}>{looks[p.slug].word}</button></li>
              ))}
            </ul>
            <fieldset className="lg:mt-6">
              <legend className="font-semibold">Size</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button key={v.id} type="button" aria-pressed={v.id === variant?.id} onClick={() => setSize(v.name)}
                    className={`min-h-12 rounded-md border border-white/50 px-4 font-semibold ${v.id === variant?.id ? "shake-on" : ""}`}>{v.name}</button>
                ))}
              </div>
            </fieldset>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {line.ok ? (
                <>
                  <span className="display text-4xl" aria-live="polite">{money(line.unitPrice, currency)}</span>
                  <AddDish name={shake.name} label="Add to cart" className="btn btn-glow"
                    lines={[{ ...pick, slug: shake.slug, name: shake.name, image: shake.image!, unitPrice: line.unitPrice, details: [...(line.variant ? [line.variant.name] : []), ...line.options.map((o) => o.name)] }]} />
                </>
              ) : <Link href={`/item/${shake.slug}`} className="btn btn-glow">Pick your flavours</Link>}
            </div>
          </div>

          <div className="flex justify-center gap-3 lg:col-span-3" role="group" aria-label="Choose a shake">
            {shakes.map((p, i) => (
              <button key={p.id} type="button" aria-pressed={i === index} aria-label={p.name} onClick={() => setIndex(i)}
                className="grid size-14 place-items-center rounded-full border border-white/50">
                <span className="block rounded-full border border-white/70 transition-all" style={{ background: looks[p.slug].bg, width: i === index ? 46 : 30, height: i === index ? 46 : 30 }} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {mix && parts.length > 0 && (
        <section aria-labelledby="goes-in" className="bg-ink text-white">
          <div className="wrap py-16 lg:py-24">
            <h2 id="goes-in" className="display text-4xl sm:text-6xl">Nothing thin goes in</h2>
            <p className="mt-3 max-w-xl text-white/80">These are the things you can put in your own shake. A price beside one is what it adds.</p>
            <ul className="mt-8 gap-x-12 sm:columns-2 lg:columns-3">
              {parts.map((o) => (
                <li key={o.id} className="flex break-inside-avoid justify-between gap-4 border-b border-white/20 py-3 text-lg">
                  <span>{o.name}</span>
                  <span className="text-white/75">{o.priceDelta > 0 ? `+ ${money(o.priceDelta, currency)}` : "Included"}</span>
                </li>
              ))}
            </ul>
            <Link href={`/item/${mix.slug}`} className="btn btn-glow mt-8">Make your own shake</Link>
          </div>
        </section>
      )}
    </div>
  );
}
