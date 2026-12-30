import type { ThaliDish } from "@/components/site/thali";
import { money } from "./format";
import { defaultSelection, priceLine, type MenuProduct } from "./pricing";

/** Turns slugs into dishes that can go straight into the cart in their default size; anything else is left out. */
export function dishPicker(products: MenuProduct[], currency: string) {
  return (slugs: readonly string[]): ThaliDish[] =>
    slugs.flatMap((slug) => {
      const p = products.find((x) => x.slug === slug && x.available);
      if (!p?.image) return [];
      const pick = defaultSelection(p);
      const line = priceLine(p, pick);
      if (!line.ok) return [];
      return [
        {
          ...pick,
          slug,
          name: p.name,
          image: p.image,
          unitPrice: line.unitPrice,
          price: money(line.unitPrice, currency),
          details: [...(line.variant ? [line.variant.name] : []), ...line.options.map((o) => o.name)],
        },
      ];
    });
}
