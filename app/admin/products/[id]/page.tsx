import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/admin/product-editor";
import { Remove } from "@/components/admin/row";
import { Head } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { uploadsReady } from "@/lib/uploads";

/** Handles /admin/products/new too, so adding and editing share one form. */
export const metadata = { title: "Edit dish" };

export default async function Product({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePage(["OWNER", "MANAGER"], `/admin/products/${encodeURIComponent(id)}`);
  const isNew = id === "new";
  const order = { orderBy: { sortOrder: "asc" } } as const;
  const [product, categories, groups, ingredients] = await Promise.all([
    isNew ? null : db.product.findFirst({ where: { id, archived: false }, include: { images: order, variants: order, modifierGroups: order, recipe: true } }),
    db.category.findMany({ ...order, select: { id: true, name: true } }),
    db.modifierGroup.findMany({ orderBy: { internalName: "asc" }, select: { id: true, internalName: true } }),
    db.ingredient.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, unit: true } }),
  ]);
  if (!isNew && !product) notFound();
  return (
    <>
      <Head title={product?.name ?? "New dish"} lead={isNew ? "Fill this in and it goes on the menu." : undefined}>
        {product && <Link className="btn btn-line" href={`/item/${product.slug}`}>View on site</Link>}
        <Link className="btn btn-line" href="/admin/products">All dishes</Link>
        {product && <Remove resource="products" id={product.id} name={product.name} goTo="/admin/products" />}
      </Head>
      <ProductEditor
        // A new key after every save gives new sizes their ids, so a second save edits them instead of adding them again.
        key={product?.updatedAt.toISOString() ?? "new"} id={product?.id}
        categories={categories.map((c) => ({ value: c.id, label: c.name }))}
        groups={groups.map((g) => ({ value: g.id, label: g.internalName }))}
        ingredients={ingredients.map((i) => ({ value: i.id, label: i.name, unit: i.unit }))}
        uploads={uploadsReady()}
        initial={{
          categoryId: product?.categoryId ?? categories[0]?.id ?? "", name: product?.name ?? "", description: product?.description ?? "",
          basePrice: String(product?.basePrice ?? ""), discountedPrice: String(product?.discountedPrice ?? ""), temperature: product?.temperature ?? "HOT", prepMinutes: String(product?.prepMinutes ?? 15),
          dietary: product?.dietary.join(", ") ?? "Halal", available: product?.available ?? true, featured: product?.featured ?? false, seasonal: product?.seasonal ?? false,
          images: product?.images.map((i) => ({ key: i.id, url: i.url, publicId: i.publicId, alt: i.alt, credit: i.credit })) ?? [],
          variants: product?.variants.map((v) => ({ key: v.id, id: v.id, name: v.name, priceDelta: String(v.priceDelta), selectionCount: String(v.selectionCount ?? ""), isDefault: v.isDefault, available: v.available })) ?? [],
          groupIds: product?.modifierGroups.map((g) => g.groupId) ?? [],
          recipe: product?.recipe.map((r) => ({ key: r.id, ingredientId: r.ingredientId, variantId: r.variantId ?? "", quantity: String(r.quantity) })) ?? [],
        }}
      />
    </>
  );
}
