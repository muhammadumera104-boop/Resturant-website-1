// One pricing engine for the product page, cart, POS and the server. The server's result is the only one that counts.
export type Temperature = "HOT" | "COLD" | "BOTH";
export type OrderType = "DELIVERY" | "PICKUP" | "DINE_IN";

export type MenuOption = { id: string; name: string; priceDelta: number; available: boolean; isDefault: boolean; requiresOptionId: string | null };
export type MenuGroup = { id: string; name: string; minSelect: number; maxSelect: number; countFromVariant: boolean; showWhenOptionId: string | null; options: MenuOption[] };
export type MenuVariant = { id: string; name: string; priceDelta: number; selectionCount: number | null; isDefault: boolean; available: boolean };
export type MenuProduct = {
  id: string; slug: string; name: string; description: string; categoryName: string; categorySlug: string;
  basePrice: number; discountedPrice: number | null; temperature: Temperature; prepMinutes: number; dietary: string[];
  available: boolean; featured: boolean; seasonal: boolean; image: string | null; alt: string; images: { url: string; alt: string }[];
  variants: MenuVariant[]; groups: MenuGroup[];
};
export type Selection = { productId: string; variantId?: string | null; optionIds: string[]; quantity: number; note?: string };

const paisa = (amount: number) => Math.round(amount * 100);
const rupees = (amount: number) => amount / 100;

export const startingPrice = (p: MenuProduct) => {
  const base = paisa(p.discountedPrice ?? p.basePrice);
  const deltas = p.variants.filter((v) => v.available).map((v) => paisa(v.priceDelta));
  return rupees(base + (deltas.length ? Math.min(...deltas) : 0));
};

/** A group can be hidden until another option is chosen, and its limit can follow the chosen size. */
export function visibleGroups(product: MenuProduct, variantId: string | null | undefined, optionIds: string[]) {
  const variant = product.variants.find((v) => v.id === variantId);
  const chosen = new Set(optionIds);
  return product.groups
    .filter((g) => !g.showWhenOptionId || chosen.has(g.showWhenOptionId))
    .map((g) => ({ ...g, limit: g.countFromVariant && variant?.selectionCount ? variant.selectionCount : g.maxSelect }));
}

export const optionBlocked = (option: MenuOption, optionIds: string[]) =>
  !option.available || Boolean(option.requiresOptionId && !optionIds.includes(option.requiresOptionId));

/** Drops choices that no longer apply, for example flavours beyond the count after moving to a smaller size. */
export function tidyOptions(product: MenuProduct, variantId: string | null | undefined, optionIds: string[]) {
  let current = optionIds;
  // Dropping one option can hide another group, so repeat until nothing changes.
  for (;;) {
    const next = visibleGroups(product, variantId, current).flatMap((g) =>
      g.options.filter((o) => current.includes(o.id) && !optionBlocked(o, current)).slice(0, g.limit).map((o) => o.id));
    if (next.length === current.length) return next;
    current = next;
  }
}

export function defaultSelection(product: MenuProduct): Selection {
  const variant = product.variants.find((v) => v.isDefault && v.available) ?? product.variants.find((v) => v.available);
  const defaults = product.groups.flatMap((g) => g.options.filter((o) => o.isDefault && o.available).map((o) => o.id));
  return { productId: product.id, variantId: variant?.id ?? null, optionIds: tidyOptions(product, variant?.id, defaults), quantity: 1 };
}

export type PricedLine = {
  ok: boolean; errors: { groupId?: string; message: string }[]; unitPrice: number; lineTotal: number; extras: number;
  variant: MenuVariant | null; options: { id: string; groupName: string; name: string; priceDelta: number }[];
};

export function priceLine(product: MenuProduct, selection: Selection): PricedLine {
  const errors: PricedLine["errors"] = [];
  if (!product.available) errors.push({ message: `${product.name} is sold out right now.` });
  if (!Number.isInteger(selection.quantity) || selection.quantity < 1 || selection.quantity > 50) errors.push({ message: "Quantity must be between 1 and 50." });

  const variant = product.variants.find((v) => v.id === selection.variantId) ?? null;
  if (product.variants.length && !variant) errors.push({ message: `Choose a size for ${product.name}.` });
  if (!product.variants.length && selection.variantId) errors.push({ message: `That size is not offered for ${product.name}.` });
  if (variant && !variant.available) errors.push({ message: `${product.name} in ${variant.name} is sold out right now.` });

  const ids = [...new Set(selection.optionIds)];
  if (ids.length !== selection.optionIds.length) errors.push({ message: "The same option was chosen twice." });

  const options: PricedLine["options"] = [];
  for (const group of visibleGroups(product, selection.variantId, ids)) {
    const picked = group.options.filter((o) => ids.includes(o.id));
    const min = Math.min(group.minSelect, group.limit);
    if (picked.length < min) errors.push({ groupId: group.id, message: min === 1 ? `Choose one: ${group.name}.` : `Choose at least ${min}: ${group.name}.` });
    if (picked.length > group.limit) errors.push({ groupId: group.id, message: `Choose up to ${group.limit}: ${group.name}.` });
    for (const o of picked) {
      if (!o.available) errors.push({ groupId: group.id, message: `${o.name} is sold out right now.` });
      else if (optionBlocked(o, ids)) errors.push({ groupId: group.id, message: `${o.name} does not go with the other choices.` });
      options.push({ id: o.id, groupName: group.name, name: o.name, priceDelta: o.priceDelta });
    }
  }
  if (options.length !== ids.length) errors.push({ message: `Some choices are not offered for ${product.name}. Please choose again.` });

  const extras = options.reduce((sum, o) => sum + paisa(o.priceDelta), 0);
  const unit = Math.max(0, paisa(product.discountedPrice ?? product.basePrice) + paisa(variant?.priceDelta ?? 0) + extras);
  return { ok: !errors.length, errors, unitPrice: rupees(unit), lineTotal: rupees(unit * Math.max(0, selection.quantity)), extras: rupees(extras), variant, options };
}

export type DiscountRule = { type: "PERCENT" | "FIXED"; value: number; minSubtotal: number; maxDiscount: number | null };
export type ZoneRule = { fee: number; minOrder: number; freeAbove: number | null };

export function discountAmount(rule: DiscountRule, subtotal: number) {
  if (subtotal < rule.minSubtotal) return 0;
  const raw = rule.type === "PERCENT" ? Math.round((paisa(subtotal) * rule.value) / 100) : paisa(rule.value);
  const capped = rule.maxDiscount === null ? raw : Math.min(raw, paisa(rule.maxDiscount));
  return rupees(Math.min(capped, paisa(subtotal)));
}

export function orderTotals(input: { lineTotals: number[]; type: OrderType; discount?: DiscountRule | null; zone?: ZoneRule | null; taxRate: number; currency: string }) {
  const subtotal = input.lineTotals.reduce((sum, line) => sum + paisa(line), 0);
  // Rupee cash has no paisa coins in use, so discount and tax are rounded to the rupee.
  const step = input.currency === "PKR" ? 100 : 1;
  const discount = input.discount ? Math.min(subtotal, Math.round(paisa(discountAmount(input.discount, rupees(subtotal))) / step) * step) : 0;
  const net = subtotal - discount;
  const tax = Math.round((net * input.taxRate) / 100 / step) * step;
  const zone = input.type === "DELIVERY" ? input.zone : null;
  const free = zone?.freeAbove != null && net >= paisa(zone.freeAbove);
  const fee = zone && !free ? paisa(zone.fee) : 0;
  return { subtotal: rupees(subtotal), discountTotal: rupees(discount), taxTotal: rupees(tax), deliveryFee: rupees(fee), total: rupees(net + tax + fee) };
}
export type Totals = ReturnType<typeof orderTotals>;
