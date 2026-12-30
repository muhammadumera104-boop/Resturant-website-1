import type { Metadata } from "next";
import Image from "next/image";
import { AddDish } from "@/components/site/add-dish";
import { LayTable } from "@/components/site/lay-table";
import { MenuBook } from "@/components/site/menu-book";
import { OfferCard } from "@/components/site/offer";
import { dishPicker } from "@/lib/dishes";
import { money } from "@/lib/format";
import { getMenu } from "@/lib/menu";
import { startingPrice } from "@/lib/pricing";
import { publicOffers } from "@/lib/public";
import { getSettings } from "@/lib/settings";

const spreads: { name: string; feeds: string; dishes: Record<string, number> }[] = [
  { name: "Solo", feeds: "For one", dishes: { "chicken-biryani": 1, "fresh-lime": 1 } },
  { name: "Couple", feeds: "For two", dishes: { "butter-chicken": 1, "seekh-kebab": 1, "mango-lassi": 2 } },
  { name: "Family", feeds: "For four", dishes: { "chicken-karahi": 1, "chicken-biryani": 2, "daal-makhani": 1, "doodh-patti": 4 } },
  { name: "Party", feeds: "For eight", dishes: { "chicken-karahi": 2, "chicken-tikka": 3, "chicken-biryani": 4, "gulab-jamun": 4, "mint-margarita": 8 } },
];
const tones = ["bg-hot-accent text-on-hot-accent", "bg-hot text-on-hot", "bg-cold text-on-cold", "bg-ink text-white"];

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: "Dastarkhwan", description: `Lay your own table at ${s.name}: mix mains, open the menu book, or take a spread for one, two, four or eight.`, alternates: { canonical: "/dastarkhwan" } };
}

export default async function DastarkhwanPage() {
  const s = await getSettings();
  const [{ products, categories }, offers] = await Promise.all([getMenu(), publicOffers(s.currency, s.timezone)]);
  const pick = dishPicker(products, s.currency);
  const mains = pick(["chicken-karahi", "butter-chicken", "chicken-biryani", "beef-nihari", "daal-makhani", "chicken-tikka", "seekh-kebab", "malai-boti"]);
  const sets = spreads.map((set) => ({ ...set, lines: pick(Object.keys(set.dishes)).map((d) => ({ ...d, quantity: set.dishes[d.slug] })) }))
    .filter((set) => set.lines.length === Object.keys(set.dishes).length);
  const biryani = pick(["chicken-biryani"]);
  const pages = categories.map((c) => ({ slug: c.slug, name: c.name, description: c.description, image: c.imageUrl, dishes: products.filter((p) => p.categorySlug === c.slug).slice(0, 6).map((p) => ({ slug: p.slug, name: p.name, price: money(startingPrice(p), s.currency) })) })).filter((c) => c.dishes.length);

  return (
    <>
      <section aria-labelledby="lay" className="bg-paper">
        <div className="wrap py-12 lg:py-20">
          <h1 id="lay" className="display text-4xl sm:text-6xl">Lay your own dastarkhwan</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">Add a dish and it lands on the cloth. The total keeps count while you argue about who wants what.</p>
          {mains.length > 0 && <LayTable dishes={mains} currency={s.currency} />}
        </div>
      </section>

      {pages.length > 0 && (
        <section aria-labelledby="book" className="overflow-hidden bg-hot text-on-hot">
          <div className="wrap py-16 lg:py-24">
            <h2 id="book" className="display text-4xl sm:text-5xl">Open the menu book</h2>
            <MenuBook pages={pages} name={s.name} />
          </div>
        </section>
      )}

      {sets.length > 0 && (
        <section aria-labelledby="sets" className="wrap py-16 lg:py-24">
          <h2 id="sets" className="display text-4xl sm:text-5xl">How many are you?</h2>
          <p className="mt-3 max-w-xl text-muted">Ready spreads at the same prices as the menu. Change anything in the cart.</p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {sets.map((set, i) => (
              <li key={set.name} className={`flex flex-col rounded-lg p-6 ${tones[i % tones.length]}`}>
                <h3 className="display text-3xl">{set.name}</h3>
                <p>{set.feeds}</p>
                <div className="my-5 flex -space-x-4">{set.lines.map((d) => <Image key={d.slug} src={d.image} alt="" width={56} height={56} className="size-14 rounded-full border-2 border-white object-cover" />)}</div>
                <ul className="mb-6 grid gap-1">{set.lines.map((d) => <li key={d.slug}>{d.quantity} × {d.name}</li>)}</ul>
                <p className="display mt-auto text-2xl">{money(set.lines.reduce((sum, d) => sum + d.unitPrice * d.quantity, 0), s.currency)}</p>
                <AddDish lines={set.lines} name={`${set.name} spread`} label="Add all to cart" className="btn mt-4 w-full bg-white text-ink" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {biryani.length > 0 && (
        <section aria-labelledby="friday" className="bg-cold text-on-cold">
          <div className="wrap grid items-center gap-10 py-16 md:grid-cols-2 lg:py-24">
            <div>
              <h2 id="friday" className="display text-[clamp(2.6rem,8vw,6rem)] leading-[.95]">Jumma means biryani</h2>
              <p className="mt-5 max-w-md text-lg">Friday lunch has one answer in Lahore. The pot is opened after prayers and it does not stay full.</p>
              <AddDish lines={biryani} name={biryani[0].name} label={`Add biryani, ${biryani[0].price}`} className="btn mt-7 bg-cold-accent text-on-cold-accent" />
            </div>
            <div className="truck-border mx-auto w-full max-w-md rounded-full"><Image src={biryani[0].image} alt="A plate of chicken biryani" width={700} height={700} sizes="(min-width: 768px) 420px, 90vw" className="aspect-square w-full rounded-full object-cover" /></div>
          </div>
        </section>
      )}

      {offers.length > 0 && (
        <section aria-labelledby="offers" className="wrap py-16 lg:py-24">
          <h2 id="offers" className="display text-4xl sm:text-5xl">Offers running now</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">{offers.map((o) => <OfferCard key={o.code} offer={o} />)}</div>
        </section>
      )}
    </>
  );
}
