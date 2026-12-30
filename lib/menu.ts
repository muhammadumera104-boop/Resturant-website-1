import "server-only";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import type { MenuProduct } from "./pricing";

const include = {
  category: true,
  images: { orderBy: { sortOrder: "asc" } },
  variants: { orderBy: { sortOrder: "asc" } },
  modifierGroups: { orderBy: { sortOrder: "asc" }, include: { group: { include: { options: { orderBy: { sortOrder: "asc" } } } } } },
} satisfies Prisma.ProductInclude;

const toMenu = (p: Prisma.ProductGetPayload<{ include: typeof include }>): MenuProduct => ({
  id: p.id, slug: p.slug, name: p.name, description: p.description, categoryName: p.category.name, categorySlug: p.category.slug,
  basePrice: Number(p.basePrice), discountedPrice: p.discountedPrice === null ? null : Number(p.discountedPrice),
  temperature: p.temperature, prepMinutes: p.prepMinutes, dietary: p.dietary,
  // A switched-off category takes its dishes off sale too.
  available: p.available && p.category.active, featured: p.featured, seasonal: p.seasonal,
  image: p.images[0]?.url ?? null, alt: p.images[0]?.alt ?? p.name, images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
  variants: p.variants.map((v) => ({ id: v.id, name: v.name, priceDelta: Number(v.priceDelta), selectionCount: v.selectionCount, isDefault: v.isDefault, available: v.available })),
  groups: p.modifierGroups.map(({ group: g }) => ({
    id: g.id, name: g.name, minSelect: g.minSelect, maxSelect: g.maxSelect, countFromVariant: g.countFromVariant, showWhenOptionId: g.showWhenOptionId,
    options: g.options.map((o) => ({ id: o.id, name: o.name, priceDelta: Number(o.priceDelta), available: o.available, isDefault: o.isDefault, requiresOptionId: o.requiresOptionId })),
  })),
});

export async function loadProducts(ids?: string[]) {
  const rows = await db.product.findMany({
    where: { archived: false, ...(ids ? { id: { in: ids } } : { category: { active: true } }) },
    include, orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
  });
  return rows.map(toMenu);
}

export async function loadMenu() {
  const [categories, products, sold] = await Promise.all([
    db.category.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true, description: true, imageUrl: true, temperature: true } }),
    loadProducts(),
    db.orderItem.groupBy({ by: ["productId"], where: { productId: { not: null }, order: { status: { not: "CANCELLED" }, isDemo: false } }, _sum: { quantity: true }, orderBy: { _sum: { quantity: "desc" } }, take: 8 }),
  ]);
  return { categories, products, bestSellerIds: sold.map((s) => s.productId as string) };
}
export type Menu = Awaited<ReturnType<typeof loadMenu>>;

/** For pages. Quotes and orders read loadProducts() so a price change counts at once. */
export const getMenu = unstable_cache(loadMenu, ["menu"], { tags: ["menu"], revalidate: 300 });
