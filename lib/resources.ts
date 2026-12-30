import "server-only";
import type { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "./auth";
import { AppError } from "./errors";
import * as s from "./schemas";

type Tx = Prisma.TransactionClient;
type Flags = z.infer<typeof s.flags>;
type Row = { id: string };
type Resource = {
  label: string;
  may: (user: CurrentUser) => boolean;
  tag?: "menu" | "settings";
  schema?: z.ZodType;
  save?: (tx: Tx, id: string | null, data: never) => Promise<Row & { name?: string; title?: string; description?: string | null }>;
  /** Which switches a list page may flip, and how. */
  toggle?: Partial<Record<keyof Flags, (tx: Tx, id: string, on: boolean) => Promise<unknown>>>;
  remove?: (tx: Tx, id: string) => Promise<unknown>;
};

const owner = (u: CurrentUser) => u.role === "OWNER";
const manager = (u: CurrentUser) => u.role === "OWNER" || u.role === "MANAGER";
const stock = (u: CurrentUser) => u.canManageInventory;

async function freeSlug(name: string, taken: (slug: string) => Promise<unknown>) {
  const base = s.slugOf(name) || "item";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await taken(slug))) return slug;
  }
}

async function saveProduct(tx: Tx, id: string | null, { images, variants, groupIds, recipe, ...data }: z.infer<typeof s.product>) {
  const row = id
    ? await tx.product.update({ where: { id }, data })
    : await tx.product.create({ data: { ...data, slug: await freeSlug(data.name, (slug) => tx.product.findUnique({ where: { slug } })), sortOrder: await tx.product.count({ where: { categoryId: data.categoryId } }) } });

  await tx.productImage.deleteMany({ where: { productId: row.id } });
  await tx.productImage.createMany({ data: images.map((image, sortOrder) => ({ ...image, sortOrder, productId: row.id })) });

  // Sizes keep their ids, because recipes and carts point at them.
  const kept = variants.flatMap((v) => (v.id ? [v.id] : []));
  await tx.productVariant.deleteMany({ where: { productId: row.id, id: { notIn: kept } } });
  const firstDefault = Math.max(0, variants.findIndex((v) => v.isDefault));
  for (const [sortOrder, { id: variantId, ...v }] of variants.entries()) {
    const values = { ...v, isDefault: sortOrder === firstDefault, sortOrder };
    if (variantId) await tx.productVariant.update({ where: { id: variantId, productId: row.id }, data: values });
    else await tx.productVariant.create({ data: { ...values, productId: row.id } });
  }

  await tx.productModifierGroup.deleteMany({ where: { productId: row.id } });
  await tx.productModifierGroup.createMany({ data: [...new Set(groupIds)].map((groupId, sortOrder) => ({ groupId, sortOrder, productId: row.id })) });

  if (recipe.some((r) => r.variantId && !kept.includes(r.variantId))) throw new AppError("A recipe line points at a size that is not on this dish.", 422, { recipe: "Save the new size first, then add its recipe." });
  await tx.recipeItem.deleteMany({ where: { productId: row.id } });
  await tx.recipeItem.createMany({ data: recipe.map((r) => ({ ...r, productId: row.id })) });
  return row;
}

async function saveGroup(tx: Tx, id: string | null, { options, ...data }: z.infer<typeof s.modifierGroup>) {
  const kept = options.flatMap((o) => (o.id ? [o.id] : []));
  if (data.showWhenOptionId && kept.includes(data.showWhenOptionId)) throw new AppError("A group cannot depend on its own option.", 422, { showWhenOptionId: "Choose an option from another group." });
  const row = id ? await tx.modifierGroup.update({ where: { id }, data }) : await tx.modifierGroup.create({ data });
  await tx.modifierOption.deleteMany({ where: { groupId: row.id, id: { notIn: kept } } });
  for (const [sortOrder, { id: optionId, ...o }] of options.entries()) {
    if (optionId && o.requiresOptionId === optionId) throw new AppError(`${o.name} cannot depend on itself.`, 422);
    if (optionId) await tx.modifierOption.update({ where: { id: optionId, groupId: row.id }, data: { ...o, sortOrder } });
    else await tx.modifierOption.create({ data: { ...o, sortOrder, groupId: row.id } });
  }
  return row;
}

export const resources: Record<string, Resource> = {
  categories: {
    label: "Category", may: manager, tag: "menu", schema: s.category,
    save: async (tx, id, data: z.infer<typeof s.category>) =>
      id ? tx.category.update({ where: { id }, data }) : tx.category.create({ data: { ...data, slug: await freeSlug(data.name, (slug) => tx.category.findUnique({ where: { slug } })), sortOrder: await tx.category.count() } }),
    toggle: { active: (tx, id, active) => tx.category.update({ where: { id }, data: { active } }) },
    remove: async (tx, id) => {
      if (await tx.product.count({ where: { categoryId: id } })) throw new AppError("Move or remove the dishes in this category first, or switch it off.", 409);
      await tx.category.delete({ where: { id } });
    },
  },
  products: {
    label: "Dish", may: manager, tag: "menu", schema: s.product, save: saveProduct,
    toggle: {
      available: (tx, id, available) => tx.product.update({ where: { id }, data: { available } }),
      featured: (tx, id, featured) => tx.product.update({ where: { id }, data: { featured } }),
    },
    // Dishes that were ordered are archived, so sales reports stay whole.
    remove: async (tx, id) => ((await tx.orderItem.count({ where: { productId: id } })) ? tx.product.update({ where: { id }, data: { archived: true, available: false, featured: false } }) : tx.product.delete({ where: { id } })),
  },
  "modifier-groups": {
    label: "Option group", may: manager, tag: "menu", schema: s.modifierGroup, save: saveGroup,
    remove: async (tx, id) => {
      const used = await tx.productModifierGroup.count({ where: { groupId: id } });
      if (used) throw new AppError(`${used} ${used === 1 ? "dish uses" : "dishes use"} this group. Take it off them first.`, 409);
      await tx.modifierGroup.delete({ where: { id } });
    },
  },
  discounts: {
    label: "Discount", may: owner, tag: "settings", schema: s.discount,
    save: (tx, id, data: z.infer<typeof s.discount>) => (id ? tx.discount.update({ where: { id }, data: data }) : tx.discount.create({ data })) as Promise<Row & { title: string }>,
    toggle: { active: (tx, id, active) => tx.discount.update({ where: { id }, data: { active } }) },
    remove: async (tx, id) => {
      if (await tx.order.count({ where: { discountId: id } })) throw new AppError("Orders used this code, so it stays in the records. Switch it off instead.", 409);
      await tx.discount.delete({ where: { id } });
    },
  },
  zones: {
    label: "Delivery area", may: owner, tag: "settings", schema: s.zone,
    save: async (tx, id, data: z.infer<typeof s.zone>) => (id ? tx.deliveryZone.update({ where: { id }, data }) : tx.deliveryZone.create({ data: { ...data, sortOrder: await tx.deliveryZone.count() } })),
    toggle: { active: (tx, id, active) => tx.deliveryZone.update({ where: { id }, data: { active } }) },
    remove: async (tx, id) => {
      if (await tx.order.count({ where: { zoneId: id } })) throw new AppError("Orders used this area, so it stays in the records. Switch it off instead.", 409);
      await tx.deliveryZone.delete({ where: { id } });
    },
  },
  locations: {
    label: "Location", may: owner, tag: "settings", schema: s.location,
    save: async (tx, id, data: z.infer<typeof s.location>) => (id ? tx.location.update({ where: { id }, data }) : tx.location.create({ data: { ...data, sortOrder: await tx.location.count() } })),
    toggle: { active: (tx, id, active) => tx.location.update({ where: { id }, data: { active } }) },
    remove: (tx, id) => tx.location.delete({ where: { id } }),
  },
  ingredients: {
    label: "Ingredient", may: stock, schema: s.ingredient,
    save: (tx, id, data: z.infer<typeof s.ingredient>) => (id ? tx.ingredient.update({ where: { id }, data }) : tx.ingredient.create({ data })),
    toggle: { active: (tx, id, active) => tx.ingredient.update({ where: { id }, data: { active } }) },
    remove: async (tx, id) => {
      if (await tx.inventoryMovement.count({ where: { ingredientId: id } })) throw new AppError("This ingredient has stock history. Switch it off instead.", 409);
      await tx.ingredient.delete({ where: { id } });
    },
  },
  expenses: {
    label: "Expense", may: owner, schema: s.expense,
    save: (tx, id, data: z.infer<typeof s.expense>) => (id ? tx.expense.update({ where: { id }, data }) : tx.expense.create({ data })),
    remove: (tx, id) => tx.expense.delete({ where: { id } }),
  },
  feedback: {
    label: "Review", may: manager, tag: "settings",
    toggle: { published: (tx, id, published) => tx.feedback.update({ where: { id }, data: { published } }) },
    remove: (tx, id) => tx.feedback.delete({ where: { id } }),
  },
  messages: {
    label: "Message", may: manager,
    toggle: { handled: (tx, id, on) => tx.contactMessage.update({ where: { id }, data: { handledAt: on ? new Date() : null } }) },
  },
  bookings: {
    label: "Booking", may: manager,
    toggle: { handled: (tx, id, on) => tx.tableBooking.update({ where: { id }, data: { handledAt: on ? new Date() : null } }) },
    remove: (tx, id) => tx.tableBooking.delete({ where: { id } }),
  },
};

export function resourceFor(name: string, user: CurrentUser) {
  const resource = Object.hasOwn(resources, name) ? resources[name] : null;
  if (!resource) throw new AppError("Not found.", 404);
  if (!resource.may(user)) throw new AppError("Your account cannot do this.", 403);
  return resource;
}
