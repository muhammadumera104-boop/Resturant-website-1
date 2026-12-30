import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mover, Toggle } from "@/components/admin/row";
import { Empty, Head, TableBox } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Dishes" };

export default async function Products({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  await requirePage(["OWNER", "MANAGER"], "/admin/products");
  const { category = "", q = "" } = await searchParams;
  const [settings, options, categories] = await Promise.all([
    getSettings(),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.category.findMany({
      where: category ? { id: category } : {}, orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, products: { where: { archived: false, ...(q && { name: { contains: q, mode: "insensitive" as const } }) }, orderBy: { sortOrder: "asc" }, include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } } },
    }),
  ]);
  const filled = categories.filter((c) => c.products.length);
  return (
    <>
      <Head title="Dishes" lead="Switch a dish off when the kitchen runs out. It shows as sold out straight away."><Link className="btn" href="/admin/products/new">Add a dish</Link></Head>
      <form className="mb-6 flex flex-wrap items-end gap-3">
        <label className="grid gap-1"><span className="label">Search</span><input className="field" type="search" name="q" defaultValue={q} /></label>
        <label className="grid gap-1"><span className="label">Category</span><select className="field" name="category" defaultValue={category}><option value="">All categories</option>{options.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <button className="btn btn-line">Show</button>
      </form>
      {!filled.length && <Empty>No dishes match.</Empty>}
      <div className="grid gap-8">
        {filled.map((c) => (
          <section key={c.id} className="grid gap-3">
            <h2 className="text-xl font-bold">{c.name}</h2>
            <TableBox label={`${c.name} dishes`}>
              <thead><tr><th>Dish</th><th className="num">Price</th><th>On sale</th><th>Featured</th>{!q && <th>Order</th>}<th><span className="sr-only">Edit</span></th></tr></thead>
              <tbody>
                {c.products.map((p, i) => (
                  <tr key={p.id}>
                    <td><Link className="link flex items-center gap-3" href={`/admin/products/${p.id}`}>{p.images[0] && <Image src={p.images[0].url} alt="" width={44} height={44} className="size-11 rounded-md object-cover" />}{p.name}</Link></td>
                    <td className="num">{p.discountedPrice ? <><s className="text-muted">{money(p.basePrice, settings.currency)}</s> {money(p.discountedPrice, settings.currency)}</> : money(p.basePrice, settings.currency)}</td>
                    <td><Toggle resource="products" id={p.id} flag="available" on={p.available} name={p.name} words={["Available", "Sold out"]} /></td>
                    <td><Toggle resource="products" id={p.id} flag="featured" on={p.featured} name={`${p.name} featured`} words={["Featured", "Not featured"]} /></td>
                    {!q && <td><Mover resource="products" ids={c.products.map((x) => x.id)} index={i} name={p.name} /></td>}
                    <td><Link className="btn btn-line btn-small" href={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`}>Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </TableBox>
          </section>
        ))}
      </div>
    </>
  );
}
