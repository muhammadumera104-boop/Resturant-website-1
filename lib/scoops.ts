import type { MenuProduct } from "./pricing";

/** The smallest size on sale that holds this many flavours. */
export const sizeFor = (product: MenuProduct, flavours: number) =>
  product.variants
    .filter((v) => v.available && (v.selectionCount ?? 0) >= Math.max(1, flavours))
    .sort((a, b) => a.selectionCount! - b.selectionCount!)[0];

// shortcut: the drawing has room for three scoops, draw more if the menu ever sells a bigger size.
export const maxFlavours = (product: MenuProduct) =>
  Math.min(3, Math.max(0, ...product.variants.filter((v) => v.available).map((v) => v.selectionCount ?? 0)));
