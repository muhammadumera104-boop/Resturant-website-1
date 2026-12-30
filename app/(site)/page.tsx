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
          <div className="world rounded-xl bg-glow p-5 text-on-glow sm:p-10">
            <h2 id="offers" className="display mb-6 text-4xl sm:text-5xl">Offers this week</h2>
            <div className="grid gap-4 text-ink md:grid-cols-3">{offers.slice(0, 3).map((o) => <OfferCard key={o.code} offer={o} />)}</div>
          </div>
        </section>
      )}

      <section aria-labelledby="story">
        <div className="grid md:grid-cols-2">
          {([["/food/story-flame.jpg", "Flames under a pan on the hot counter", "bg-hot text-on-hot", "The flame side", "Karahis are cooked one order at a time, in the pan they are served in. Naan goes in the tandoor when your order is called, not before."],
            ["/food/story-pour.jpg", "Chai being poured into clay cups", "bg-cold text-on-cold", "The ice side", "Lassi is churned to order, fruit is cut the same day, and scoops are built in the order you pick them."]] as const).map(([src, alt, tone, title, text]) => (
            <div key={src} className={`flex flex-col ${tone}`}>
              <div className="relative aspect-[4/3]"><Image src={src} alt={alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /></div>
              <div className="p-7 lg:p-12"><h3 className="display text-3xl lg:text-5xl">{title}</h3><p className="mt-3 max-w-md text-lg">{text}</p></div>
            </div>
          ))}
        </div>
        <div className="wrap grid gap-5 py-14 lg:grid-cols-[1fr_1.3fr_auto] lg:items-center">
          <h2 id="story" className="display text-3xl sm:text-4xl">Two counters, one kitchen</h2>
          <p className="text-lg">{s.about}</p>
          <Link href="/about" className="btn btn-line justify-self-start">Read our story</Link>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="bg-white py-16" aria-labelledby="reviews">
          <div className="wrap">
            <h2 id="reviews" className="display mb-7 text-4xl sm:text-5xl">What guests said</h2>
            <ul className="grid gap-8 md:grid-cols-3">
              {reviews.map((r) => (
                <li key={r.id}>
                  <p className="flex gap-0.5 text-world"><span className="sr-only">{r.rating} out of 5</span>{Array.from({ length: r.rating }, (_, i) => <Star key={i} size={20} fill="currentColor" aria-hidden />)}</p>
                  <blockquote className="mt-3 text-xl font-medium leading-snug">{r.comment}</blockquote>
                  <p className="mt-3 font-semibold">{r.name}{r.isSample && <span className="tag ml-2">Sample review</span>}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="grid bg-white lg:grid-cols-2" aria-labelledby="visit">
        <div className="relative min-h-80"><Image src="/food/interior.jpg" alt="Tables inside a restaurant dining room" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div>
        <div className="grid content-center gap-6 p-7 lg:p-14">
          <h2 id="visit" className="display text-4xl sm:text-5xl">Come and sit down</h2>
          <p className="text-lg">{s.address}<br /><a className="link" href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></p>
          <div className="max-w-md"><p className="mb-3 font-bold">{openText(s)}</p><Hours hours={s.hours} /></div>
          <div className="flex flex-wrap gap-3">
            <a className="btn" target="_blank" rel="noreferrer" href={s.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`}>Open the map</a>
            <Link className="btn" href="/reserve">Book a table</Link>
            <Link className="btn btn-line" href="/contact">Write to us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
