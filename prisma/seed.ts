// Fills an EMPTY database with the menu, settings and the first owner. Safe to run again: it stops if a menu exists.
try { process.loadEnvFile(); } catch { /* hosted environments set variables directly */ }
import { brandDefaults } from "../lib/brand";
import { hashPassword } from "../lib/password";
import { categories, groups, ingredients } from "./menu";
import photos from "./photos.json";

const zones: [string, number, number, number | null, number][] = [
  ["Gulberg", 120, 500, 3000, 35], ["Model Town", 150, 600, 3500, 40], ["Garden Town", 150, 600, 3500, 40],
  ["Johar Town", 200, 800, 4000, 50], ["DHA Phase 1 to 6", 220, 800, 4500, 50], ["Cantt", 180, 700, 4000, 45],
];

async function main() {
  const { db } = await import("../lib/db");

  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;
  if (!(await db.user.count({ where: { role: "OWNER" } }))) {
    if (!email || !password || password.length < 10) throw new Error("Set OWNER_EMAIL and OWNER_PASSWORD (10+ characters) in .env first.");
    await db.user.create({
      data: { email, name: "Owner", role: "OWNER", emailVerifiedAt: new Date(), passwordHash: await hashPassword(password), staffProfile: { create: { canManageInventory: true } } },
    });
    if (process.env.SEED_DEMO_USERS === "1") {
      const passwordHash = await hashPassword(password);
      const base = { passwordHash, emailVerifiedAt: new Date() };
      await db.user.create({ data: { ...base, email: "manager@thandagaram.test", name: "Demo Manager", phone: "03000000001", role: "MANAGER", staffProfile: { create: { canManageInventory: true } } } });
      await db.user.create({ data: { ...base, email: "rider@thandagaram.test", name: "Demo Rider", phone: "03000000002", role: "RIDER", staffProfile: { create: { vehicle: "Motorbike" } } } });
      await db.user.create({ data: { ...base, email: "rider2@thandagaram.test", name: "Second Rider", phone: "03000000003", role: "RIDER", staffProfile: { create: { vehicle: "Motorbike" } } } });
      await db.user.create({ data: { ...base, email: "customer@thandagaram.test", name: "Demo Customer", phone: "03000000004", role: "CUSTOMER", customerProfile: { create: {} } } });
    }
  }

  if (await db.category.count()) return console.log("Menu already there, nothing changed.");

  await db.restaurantSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...brandDefaults, taxRate: 16 } });
  await db.openingHour.createMany({ data: Array.from({ length: 7 }, (_, day) => ({ day, closed: false, opensAt: 480, closesAt: 1500 })), skipDuplicates: true });
  await db.deliveryZone.createMany({ data: zones.map(([name, fee, minOrder, freeAbove, etaMinutes], sortOrder) => ({ name, fee, minOrder, freeAbove, etaMinutes, sortOrder })) });
  await db.location.create({ data: { name: "Gulberg kitchen", address: "Main Boulevard, Gulberg III, Lahore", note: "Dine-in, pickup and delivery. Placeholder address, edit it in Settings." } });

  await db.ingredient.createMany({ data: ingredients.map(([name, unit, stock, lowStock, unitCost]) => ({ name, unit, stock, lowStock, unitCost })) });
  const ingredientId = new Map((await db.ingredient.findMany()).map((i) => [i.name, i.id]));

  // Options point at other options (iced -> ice level), so ids are collected first and linked after.
  const optionId = new Map<string, string>();
  const groupId = new Map<string, string>();
  for (const g of groups) {
    const row = await db.modifierGroup.create({
      data: {
        name: g.name, internalName: g.internal, minSelect: g.min, maxSelect: g.max, countFromVariant: g.countFromVariant ?? false,
        options: { create: g.options.map((o, sortOrder) => ({ name: o.name, priceDelta: o.price ?? 0, isDefault: o.isDefault ?? false, sortOrder })) },
      },
      include: { options: true },
    });
    groupId.set(g.key, row.id);
    for (const o of g.options) if (o.key) optionId.set(o.key, row.options.find((x) => x.name === o.name)!.id);
    for (const o of g.options) if (o.requires) optionId.set(`need:${o.requires}:${row.options.find((x) => x.name === o.name)!.id}`, o.requires);
  }
  for (const g of groups) if (g.showWhen) await db.modifierGroup.update({ where: { id: groupId.get(g.key)! }, data: { showWhenOptionId: optionId.get(g.showWhen)! } });
  for (const [key, need] of optionId) if (key.startsWith("need:")) await db.modifierOption.update({ where: { id: key.split(":").at(-1)! }, data: { requiresOptionId: optionId.get(need)! } });

  const credit = photos as Record<string, { by: string; url: string; license: string }>;
  for (const [i, c] of categories.entries()) {
    const category = await db.category.create({ data: { name: c.name, slug: c.slug, description: c.text, temperature: c.temp, sortOrder: i, imageUrl: `/food/${c.products[0].slug}.jpg` } });
    for (const [sortOrder, p] of c.products.entries()) {
      await db.product.create({
        data: {
          categoryId: category.id, name: p.name, slug: p.slug, description: p.text, basePrice: p.price, discountedPrice: p.sale, temperature: p.temp,
          prepMinutes: p.mins, dietary: p.tags ?? [], featured: p.featured ?? false, seasonal: p.seasonal ?? false, sortOrder,
          images: { create: { url: `/food/${p.slug}.jpg`, alt: p.name, credit: credit[p.slug] ? `${credit[p.slug].by}, ${credit[p.slug].license}, ${credit[p.slug].url}` : null } },
          variants: { create: (p.variants ?? []).map((v, n) => ({ name: v.name, priceDelta: v.delta, selectionCount: v.count, isDefault: v.isDefault ?? false, sortOrder: n })) },
          modifierGroups: { create: (p.groups ?? []).map((key, n) => ({ groupId: groupId.get(key)!, sortOrder: n })) },
          recipe: { create: Object.entries(p.recipe ?? {}).map(([name, quantity]) => ({ ingredientId: ingredientId.get(name)!, quantity })) },
        },
      });
    }
  }

  await db.discount.createMany({
    data: [
      { code: "PEHLA15", title: "15% off your first order", description: "First order only, up to Rs 400 off.", type: "PERCENT", value: 15, minSubtotal: 800, maxDiscount: 400, perCustomerLimit: 1 },
      { code: "THANDA100", title: "Rs 100 off above Rs 1,200", description: "Works on hot things too.", type: "FIXED", value: 100, minSubtotal: 1200 },
      { code: "GHARWALE", title: "Rs 500 off family orders", description: "For orders above Rs 5,000.", type: "FIXED", value: 500, minSubtotal: 5000 },
    ],
  });
  await db.feedback.createMany({
    data: [
      { name: "Sample customer", rating: 5, comment: "This is a sample review. Real ones replace it once customers rate their orders.", published: true, isSample: true },
      { name: "Sample customer", rating: 4, comment: "Another sample. Publish or hide reviews from the dashboard.", published: true, isSample: true },
    ],
  });
  console.log({ categories: await db.category.count(), products: await db.product.count(), groups: await db.modifierGroup.count(), recipes: await db.recipeItem.count() });
}

main().then(() => process.exit(0)).catch((error) => { console.error(error); process.exit(1); });
