import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MenuGrid } from "@/components/site/product-tile";
import { getMenu } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const [{ slug }, menu] = await Promise.all([params, getMenu()]);
  return { menu, category: menu.categories.find((c) => c.slug === slug) };
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await find(params);
  return category ? { title: category.name, description: category.description ?? undefined, alternates: { canonical: `/menu/${category.slug}` } } : {};
}

export default async function CategoryPage({ params }: Props) {
  const [{ menu, category }, s] = await Promise.all([find(params), getSettings()]);
  if (!category) notFound();
  const cold = category.temperature === "COLD";
  return (
    <>
      <div className={`${cold ? "bg-cold text-on-cold" : "bg-hot text-on-hot"} under-header category-head grid md:grid-cols-2`}>
        <div className="grid content-center px-5 py-10 md:py-16 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
          <Link href="/menu" className="link mb-4 w-fit py-1">Full menu</Link>
          <h1 className={`display text-[clamp(4rem,9vw,8rem)] leading-[.85] ${cold ? "text-cold-accent" : "text-hot-accent"}`}>{category.name}</h1>
          {category.description && <p className="mt-3 max-w-md text-lg">{category.description}</p>}
        </div>
        {category.imageUrl && <div className="category-photo"><Image src={category.imageUrl} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="scene-photo push" /></div>}
      </div>
      <div className="wrap py-10">
        <MenuGrid products={menu.products.filter((p) => p.categorySlug === category.slug)} currency={s.currency} feature />
        <nav aria-label="Other sections" className="mt-14 flex flex-wrap gap-2">
          {menu.categories.filter((c) => c.id !== category.id).map((c) => <Link key={c.id} href={`/menu/${c.slug}`} className="btn btn-line">{c.name}</Link>)}
        </nav>
      </div>
    </>
  );
}
