import { money } from "@/lib/format";
import type { Totals as Sums } from "@/lib/pricing";

/** The sums at the foot of every receipt. Same rows in the cart, checkout, order page, POS and print. */
export function Totals({ totals, currency, taxLabel, taxRate, discountLabel, delivery, needsArea }: {
  totals: Sums; currency: string; taxLabel: string; taxRate: number; discountLabel?: string | null; delivery: boolean; needsArea?: boolean;
}) {
  const rows: [string, string][] = [["Subtotal", money(totals.subtotal, currency)]];
  if (totals.discountTotal > 0) rows.push([discountLabel ? `Discount (${discountLabel})` : "Discount", `−${money(totals.discountTotal, currency)}`]);
  if (totals.taxTotal > 0) rows.push([`${taxLabel} ${taxRate}%`, money(totals.taxTotal, currency)]);
  if (delivery) rows.push(["Delivery", needsArea ? "Choose your area" : totals.deliveryFee === 0 ? "Free" : money(totals.deliveryFee, currency)]);
  return (
    <dl className="grid gap-1">
      {rows.map(([name, value]) => <div key={name} className="flex justify-between gap-4"><dt>{name}</dt><dd className="text-right">{value}</dd></div>)}
      <div className="mt-2 flex items-baseline justify-between gap-4 text-2xl font-bold"><dt>Total</dt><dd>{money(totals.total, currency)}</dd></div>
    </dl>
  );
}
