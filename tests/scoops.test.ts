import { expect, test } from "vitest";
import { pictureOf } from "@/components/site/ice-cream";
import type { MenuProduct } from "@/lib/pricing";
import { maxFlavours, sizeFor } from "@/lib/scoops";

const menu = (sizes: [number | null, boolean][]) =>
  ({ variants: sizes.map(([selectionCount, available], i) => ({ id: String(i), selectionCount, available })) }) as unknown as MenuProduct;

test("the size follows the number of flavours and skips sizes that are off sale", () => {
  const all = menu([[3, true], [1, true], [2, true]]);
  expect([0, 1, 2, 3, 4].map((n) => sizeFor(all, n)?.selectionCount)).toEqual([1, 1, 2, 3, undefined]);
  expect(maxFlavours(all)).toBe(3);
  const some = menu([[1, true], [2, true], [3, false], [null, true]]);
  expect(sizeFor(some, 3)).toBeUndefined();
  expect(maxFlavours(some)).toBe(2);
  expect(maxFlavours(menu([]))).toBe(0);
});

test("each option gets its own picture", () => {
  const shown = ["Coconut", "Crushed nuts", "Chocolate", "Chocolate sauce", "Strawberry", "Fresh fruit", "Bubblegum"].map(pictureOf);
  expect(shown).toEqual(["/ice/scoop-coconut.webp", "/ice/nuts.webp", "/ice/scoop-chocolate.webp", "/ice/chocolate-sauce.webp", "/ice/scoop-strawberry.webp", "/ice/fruit.webp", null]);
});
