"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { MenuProduct } from "@/lib/pricing";
import type { Menu } from "@/lib/menu";
import { MenuGrid } from "./product-tile";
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
        <div><h2 id="picks" className="display text-4xl text-glow sm:text-6xl">{names[temp]}</h2><p className="mt-2 text-lg">{lines[temp]}</p></div>
        <Link href="/menu" className="btn">See the full menu</Link>
      </div>
      <MenuGrid products={list} currency={currency} />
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
  const filtering = words.length > 0 || diet !== null;
  const sections = counters.flatMap(({ categories }) => categories.map((k) => k.slug)).join(" ");
  const bar = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");
  useEffect(() => {
    // the band of screen just under the sticky bars decides which section is being read
    const seen = new IntersectionObserver((entries) => {
      const hit = entries.find((e) => e.isIntersecting);
      if (hit) setActive(hit.target.id);
    }, { rootMargin: "-25% 0px -74% 0px" });
    for (const id of sections.split(" ")) { const el = id && document.getElementById(id); if (el) seen.observe(el); }
    return () => seen.disconnect();
  }, [sections]);
  useEffect(() => {
    const nav = bar.current, chip = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !chip) return;
    nav.scrollTo({ left: chip.offsetLeft - nav.offsetLeft - (nav.clientWidth - chip.clientWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);
  return (
    <>
      <header className="menu-head under-header world">
        <Image src="/cut/beef-nihari.webp" alt="" width={861} height={708} sizes="(min-width: 768px) 34rem, 60vw" priority className="menu-head-hot" />
        <Image src="/cut/mint-margarita.webp" alt="" width={565} height={1022} sizes="(min-width: 768px) 16rem, 30vw" priority className="menu-head-cold" />
        <div className="wrap relative py-10 lg:py-16">
          <h1 className="display text-[clamp(5rem,20vw,13rem)] leading-[.8]">Menu</h1>
      <div className="mt-8 flex flex-wrap gap-3">
        <label className="relative min-w-60 flex-1 sm:max-w-sm"><span className="sr-only">Search the menu</span>
          <Search size={18} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" className="field pl-10" placeholder="Search: karahi, shake, chai" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div role="group" aria-label="Diet" className="flex flex-wrap gap-2">
          {known.map((d) => <button key={d} type="button" aria-pressed={diet === d} onClick={() => setDiet(diet === d ? null : d)} className={`btn ${diet === d ? "" : "btn-line"}`}>{d}</button>)}
        </div>
      </div>
        </div>
      </header>
      <div className="sticky top-16 z-30 border-b border-line bg-steel">
        <nav ref={bar} aria-label="Menu sections" className="no-bar menu-bar wrap flex gap-2 overflow-x-auto py-2">
          {counters.flatMap(({ c, categories }) => categories.map((k) => (
            <a key={k.id} href={`#${k.slug}`} aria-current={active === k.slug ? "true" : undefined} className="flex min-h-11 shrink-0 items-center gap-2 rounded-md bg-paper pr-3 font-semibold transition-colors hover:bg-glow hover:text-on-glow aria-[current]:bg-glow aria-[current]:text-on-glow">
              <span className={`relative size-11 overflow-hidden rounded-l-md ${c === "hot" ? "bg-hot" : "bg-cold"}`}>{k.imageUrl && <Image src={k.imageUrl} alt="" fill sizes="44px" className="object-cover" />}</span>{k.name}
            </a>
          )))}
        </nav>
      </div>
      <p role="status" className="sr-only">{shown.length} dishes</p>
      {shown.length === 0 && (
        <div className="wrap py-20"><p className="display text-3xl">Nothing by that name</p><p className="mt-2">Try a shorter word, or <button className="link" onClick={() => { setQuery(""); setDiet(null); }}>see everything</button>.</p></div>
      )}
      {counters.map(({ c, categories }) => categories.length > 0 && (
        <section key={c} aria-labelledby={`counter-${c}`} className={filtering ? "" : "pt-10"}>
          {filtering ? <h2 id={`counter-${c}`} className="sr-only">{names[c]}</h2> : <div className={`counter-band ${c === "hot" ? "bg-hot text-on-hot" : "bg-cold text-on-cold"}`}>
            <Image src={c === "hot" ? "/cut/tikka-pizza.webp" : "/cut/strawberry-shake.webp"} alt="" width={c === "hot" ? 900 : 361} height={c === "hot" ? 900 : 786} sizes="(min-width: 768px) 40rem, 70vw" className={`band-cut band-${c}`} />
            <div className="wrap relative"><h2 id={`counter-${c}`} className={`display ${c === "hot" ? "text-hot-accent" : "text-cold-accent"}`}>{names[c]}</h2><p className="mt-4 max-w-md text-lg">{lines[c]}</p></div>
          </div>}
          {categories.map((k) => (
            <section key={k.id} id={k.slug} aria-labelledby={`h-${k.slug}`} className="wrap pt-12 lg:pt-16">
              <h3 id={`h-${k.slug}`} className="display text-3xl sm:text-4xl"><Link href={`/menu/${k.slug}`} className="hover:underline">{k.name}</Link></h3>
              {k.description && <p className="mt-1">{k.description}</p>}
              <div className="mt-6"><MenuGrid products={shown.filter((p) => p.categorySlug === k.slug)} currency={currency} feature={!query} /></div>
            </section>
          ))}
        </section>
      ))}
      <div className="h-20" />
    </>
  );
}
