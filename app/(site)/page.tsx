import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ApniIceCream } from "@/components/site/apni-ice-cream";
import { ApniThali } from "@/components/site/apni-thali";
import { CounterPicks } from "@/components/site/counter";
import { Hours } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { OfferCard } from "@/components/site/offer";
import { ProductTile, tileGrid } from "@/components/site/product-tile";
import { BurgerLayers } from "@/components/site/burger-layers";
import { Fire } from "@/components/site/fire";
import { PileUp } from "@/components/site/pile-up";
import { PizzaTable } from "@/components/site/pizza";
import { Shakes } from "@/components/site/shakes";
import { DrinksRow, Marquee, Moods, OneBite } from "@/components/site/strips";
import { dishPicker } from "@/lib/dishes";
import { getMenu } from "@/lib/menu";
import { openText } from "@/lib/open-text";
import { publicOffers, publishedReviews } from "@/lib/public";
import { getSettings } from "@/lib/settings";
import { getTemp } from "@/lib/temp";

const onThali = {
  hot: ["chicken-karahi", "chicken-tikka", "chicken-biryani", "butter-chicken", "halwa-puri", "aloo-paratha", "masala-chai"],
  cold: ["scoops", "mango-lassi", "pista-kulfi", "falooda", "gol-gappay", "mint-margarita", "strawberry-shake"],
};

const sides = [
  { id: "flame", href: "/menu/karahi-handi", src: "/food/story-flame.jpg", alt: "Flames climbing around a pan", title: "The flame side", text: "Karahis are cooked one order at a time, in the pan they are served in.", go: "See karahi and handi" },
  { id: "chai", href: "/chai", src: "/food/story-pour.jpg", alt: "Chai being poured into clay cups", title: "The chai side", text: "Milk, leaf and patience. Poured into clay, never paper.", go: "See how chai is made" },
  { id: "ice", href: "/menu/cold-drinks", src: "/food/mango-lassi.jpg", alt: "A tall glass of mango lassi beside cut mango", title: "The ice side", text: "Lassi is churned to order and fruit is cut the same day.", go: "See lassi and cold drinks" },
];

export default async function Home() {
  const [s, menu, temp] = await Promise.all([getSettings(), getMenu(), getTemp()]);
  const [offers, reviews] = await Promise.all([publicOffers(s.currency, s.timezone), publishedReviews(3)]);
  const bowls = dishPicker(menu.products, s.currency);
  const thali = { hot: bowls(onThali.hot), cold: bowls(onThali.cold) };
  const onSale = (slug: string) => menu.products.find((p) => p.slug === slug && p.available);
  const all = (slugs: string[]) => slugs.flatMap((slug) => onSale(slug) ?? []);
  const [burger] = bowls(["smash-burger"]);
  const [biryani] = bowls(["chicken-biryani"]);
  const scoops = onSale("scoops");
  const best = menu.bestSellerIds.flatMap((id) => menu.products.filter((p) => p.id === id && p.available)).slice(0, 4);
  const featured = [...menu.products].sort((a, b) => Number(b.featured) - Number(a.featured)).filter((p) => p.available);
  return (
    <>
      <Hero initial={temp} dishes={thali} status={openText(s)}
        about="One kitchen, two counters. Karahi, tikka and chai on the flame side. Lassi, kulfi and shakes on the ice side." />

      <ApniThali initial={temp} dishes={thali} currency={s.currency} />

      {burger && <BurgerLayers burger={burger} />}
      <PileUp dishes={bowls(["smash-burger", "crispy-chicken-burger", "club-sandwich", "samosa", "chicken-wings", "masala-fries", "gol-gappay", "cola", "mint-margarita"])} currency={s.currency} />
      <PizzaTable products={all(["tikka-pizza", "margherita"])} currency={s.currency} />
      <Marquee hot={thali.hot.map((d) => d.name)} cold={thali.cold.map((d) => d.name)} />
      <Fire products={all(["chicken-karahi", "beef-nihari", "chicken-biryani", "seekh-kebab", "chicken-wings"])} currency={s.currency} />
      <Shakes products={all(["chocolate-shake", "strawberry-shake", "cookie-shake", "your-shake"])} currency={s.currency} />

      {scoops && <ApniIceCream product={scoops} shakeHref={onSale("your-shake") ? "/item/your-shake" : null} currency={s.currency} />}

      <CounterPicks products={featured} initial={temp} currency={s.currency} />

      {biryani && <OneBite dish={biryani} />}
      <DrinksRow dishes={bowls(["mango-lassi", "mint-margarita", "iced-coffee", "watermelon-juice", "fresh-lime", "cola"])} />
      <Moods />

      <section className="bg-ink py-14 text-white" aria-labelledby="sections">
        <h2 id="sections" className="display wrap mb-6 text-3xl sm:text-5xl">Pick a section</h2>
        <ul className="no-bar wrap flex snap-x scroll-px-5 gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-6">
          {menu.categories.map((c) => (
            <li key={c.id} className="w-40 shrink-0 snap-start lg:w-auto">
              <Link href={`/menu/${c.slug}`} className="group block">
                <span className="relative block aspect-square overflow-hidden rounded-lg">{c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="200px" className="object-cover transition-transform duration-300 group-hover:scale-105" />}</span>
                <span className="mt-2 block text-lg font-bold group-hover:underline">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {best.length > 0 && (
        <section className="wrap pt-16 lg:pt-24" aria-labelledby="best">
          <h2 id="best" className="display text-4xl sm:text-5xl">Ordered the most</h2><p className="mb-7 mt-2 text-lg">Counted from real orders over the last weeks.</p>
          <div className={tileGrid}>{best.map((p) => <ProductTile key={p.id} product={p} currency={s.currency} />)}</div>
        </section>
      )}

      {offers.length > 0 && (
        <section className="wrap py-16 lg:py-24" aria-labelledby="offers">
          <h2 id="offers" className="display mb-6 text-4xl sm:text-5xl">Offers this week</h2>
          <div className="border-b border-line">{offers.slice(0, 3).map((o) => <OfferCard key={o.code} offer={o} />)}</div>
        </section>
      )}

      <section className="bg-ink text-white" aria-labelledby="story">
        <div className="wrap grid gap-5 pb-10 pt-16 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:pt-24">
          <h2 id="story" className="display text-4xl sm:text-6xl">One kitchen, flame and ice</h2>
          <div><p className="max-w-prose text-lg text-white/85">{s.about}</p><Link href="/about" className="link mt-4 inline-block">Read our story</Link></div>
        </div>
        <ul className="sides">
          {sides.map((side) => (
            <li key={side.href} className="side" data-side={side.id}>
              <Link href={side.href}>
                <Image src={side.src} alt={side.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="side-photo push" />
                <span className="side-light" aria-hidden />
                <span className="side-text">
                  <span className="display block text-3xl lg:text-4xl">{side.title}</span>
                  <span className="mt-2 block max-w-sm text-lg text-white/90">{side.text}</span>
                  <span className="mt-4 inline-block font-semibold underline underline-offset-4">{side.go}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {reviews.length > 0 && (
        <section className="bg-ink py-20 text-white" aria-labelledby="reviews">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_2fr]">
            <h2 id="reviews" className="display text-4xl sm:text-5xl">What guests said</h2>
            <ul className="divide-y divide-white/15">
              {reviews.map((r) => (
                <li key={r.id} className="py-8 first:pt-0 last:pb-0">
                  <p className="flex gap-0.5 text-hot-accent"><span className="sr-only">{r.rating} out of 5</span>{Array.from({ length: r.rating }, (_, i) => <Star key={i} size={18} fill="currentColor" aria-hidden />)}</p>
                  <blockquote className="display mt-4 text-2xl leading-snug sm:text-3xl">{r.comment}</blockquote>
                  <p className="mt-3 text-white/80">{r.name}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="visit relative isolate overflow-clip bg-hot text-on-hot" aria-labelledby="visit">
        <Image src="/food/interior.jpg" alt="Tables inside a restaurant dining room" fill sizes="100vw" className="push -z-10 object-cover" />
        <span className="near near-anise near-br" aria-hidden />
        <div className="wrap grid gap-6 py-20 lg:py-32">
          <h2 id="visit" className="display text-5xl sm:text-6xl">Come and sit down</h2>
          <p className="text-lg">{s.address}<br /><a className="link" href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></p>
          <div className="max-w-md"><p className="mb-3 font-bold">{openText(s)}</p><Hours hours={s.hours} /></div>
          <div className="flex flex-wrap gap-3">
            <a className="btn btn-glow" target="_blank" rel="noreferrer" href={s.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`}>Open the map</a>
            <Link className="btn btn-line" href="/reserve">Book a table</Link>
            <Link className="btn btn-line" href="/contact">Write to us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
