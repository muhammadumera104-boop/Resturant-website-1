"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import type { MenuProduct } from "@/lib/pricing";
import type { Menu } from "@/lib/menu";
import { ProductTile, tileGrid } from "./product-tile";
import { useTemp, type Temp } from "./temp-switch";

const names = { hot: "Garam counter", cold: "Thanda counter" };
const lines = { hot: "Straight off the tawa, the coals and the stove.", cold: "Out of the freezer, over ice, or blended to order." };

/** Home page: a few dishes from the counter the visitor picked. */
export function CounterPicks({ products, initial, currency }: { products: MenuProduct[]; initial: Temp; currency: string }) {
  const temp = useTemp(initial);
  const list = products.filter((p) => p.temperature !== (temp === "hot" ? "COLD" : "HOT")).slice(0, 8);
  return (
    <section className="wrap py-16 lg:py-24" aria-labelledby="picks">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><h2 id="picks" className="display text-4xl text-world sm:text-6xl">{names[temp]}</h2><p className="mt-2 text-lg">{lines[temp]}</p></div>
        <Link href="/menu" className="btn">See the full menu</Link>
      </div>
      <div className={tileGrid}>{list.map((p) => <ProductTile key={p.id} product={p} currency={currency} />)}</div>
    </section>
  );
}

const diets = ["Vegetarian", "Vegan"];

/** The menu page. The switch decides which counter comes first; nothing is ever hidden by it. */
export function MenuBrowser({ menu, initial, currency }: { menu: Menu; initial: Temp; currency: string }) {
  const temp = useTemp(initial);
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<string | null>(null);
  const known = diets.filter((d) => menu.products.some((p) => p.dietary.some((x) => x.toLowerCase() === d.toLowerCase())));
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = menu.products.filter((p) => words.every((w) => `${p.name} ${p.categoryName} ${p.description}`.toLowerCase().includes(w))
    && (!diet || p.dietary.some((x) => x.toLowerCase() === diet.toLowerCase())));
  const counterOf = (t: string): Temp => (t === "HOT" ? "hot" : t === "COLD" ? "cold" : temp);
  const order: Temp[] = temp === "hot" ? ["hot", "cold"] : ["cold", "hot"];
  const counters = order.map((c) => ({ c, categories: menu.categories.filter((k) => counterOf(k.temperature) === c && shown.some((p) => p.categorySlug === k.slug)) }));
  return (
    <>
      <div className="sticky top-16 z-30 border-b border-line bg-steel">
        <nav aria-label="Menu sections" className="no-bar wrap flex gap-2 overflow-x-auto py-2">
          {counters.flatMap(({ c, categories }) => categories.map((k) => (
            <a key={k.id} href={`#${k.slug}`} className="flex min-h-11 shrink-0 items-center gap-2 rounded-md bg-white pr-3 font-semibold hover:bg-ink hover:text-white">
              <span className={`relative size-11 overflow-hidden rounded-l-md ${c === "hot" ? "bg-hot" : "bg-cold"}`}>{k.imageUrl && <Image src={k.imageUrl} alt="" fill sizes="44px" className="object-cover" />}</span>{k.name}
            </a>
          )))}
        </nav>
      </div>
      <div className="wrap flex flex-wrap gap-3 pt-6">
        <label className="relative min-w-60 flex-1 sm:max-w-sm"><span className="sr-only">Search the menu</span>
          <Search size={18} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" className="field pl-10" placeholder="Search: karahi, shake, chai" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div role="group" aria-label="Diet" className="flex flex-wrap gap-2">
          {known.map((d) => <button key={d} type="button" aria-pressed={diet === d} onClick={() => setDiet(diet === d ? null : d)} className={`btn ${diet === d ? "" : "btn-line"}`}>{d}</button>)}
        </div>
      </div>
      <p role="status" className="sr-only">{shown.length} dishes</p>
      {shown.length === 0 && (
        <div className="wrap py-20"><p className="display text-3xl">Nothing by that name</p><p className="mt-2">Try a shorter word, or <button className="link" onClick={() => { setQuery(""); setDiet(null); }}>see everything</button>.</p></div>
      )}
      {counters.map(({ c, categories }) => categories.length > 0 && (
        <section key={c} aria-labelledby={`counter-${c}`} className="pt-10">
          <div className={c === "hot" ? "bg-hot text-on-hot" : "bg-cold text-on-cold"}>
            <div className="wrap flex flex-wrap items-baseline gap-x-6 py-5"><h2 id={`counter-${c}`} className="display text-4xl sm:text-6xl">{names[c]}</h2><p className="text-lg">{lines[c]}</p></div>
          </div>
          {categories.map((k) => (
            <section key={k.id} id={k.slug} aria-labelledby={`h-${k.slug}`} className="wrap pt-10">
              <h3 id={`h-${k.slug}`} className="display text-2xl sm:text-3xl"><Link href={`/menu/${k.slug}`} className="hover:underline">{k.name}</Link></h3>
              {k.description && <p className="mt-1">{k.description}</p>}
              <div className={`mt-4 ${tileGrid}`}>{shown.filter((p) => p.categorySlug === k.slug).map((p) => <ProductTile key={p.id} product={p} currency={currency} />)}</div>
            </section>
          ))}
        </section>
      ))}
      <div className="h-20" />
    </>
  );
}
