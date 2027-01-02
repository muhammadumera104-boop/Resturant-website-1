"use client";

import Image from "next/image";
import { useState } from "react";
import { Stepper } from "@/components/option-picker";
import { money } from "@/lib/format";
import { AddDish } from "./add-dish";
import type { ThaliDish } from "./thali";

export function LayTable({ dishes, currency }: { dishes: ThaliDish[]; currency: string }) {
  const [counts, setCounts] = useState<Record<string, number>>({ [dishes[0].slug]: 1 });
  const lines = dishes.filter((d) => counts[d.slug]).map((d) => ({ ...d, quantity: counts[d.slug] }));
  const total = lines.reduce((sum, d) => sum + d.unitPrice * d.quantity, 0);
  return (
    <div className="mt-10 grid items-start gap-8 lg:grid-cols-[24rem_1fr]">
      <ul className="order-2 divide-y divide-line lg:order-1">
        {dishes.map((d) => (
          <li key={d.slug} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0"><p className="font-bold">{d.name}</p><p className="text-muted">{d.price}</p></div>
            <Stepper value={counts[d.slug] ?? 0} min={0} label={d.name} onChange={(n) => setCounts({ ...counts, [d.slug]: n })} />
          </li>
        ))}
      </ul>
      <div className="order-1 grid gap-5 lg:sticky lg:top-24 lg:order-2">
        <div aria-hidden="true" className="wood-frame rounded-lg">
          <div className="flex min-h-[20rem] flex-wrap content-center items-center justify-center gap-[3%] rounded cloth p-9 sm:min-h-[26rem]">
            {lines.map((d) => (
              <div key={d.slug} className={`dish-drop relative ${lines.length < 3 ? "w-[42%]" : lines.length < 5 ? "w-[34%]" : "w-[29%] sm:w-[22%]"}`}>
                <Image src={d.image} alt="" width={360} height={360} loading="eager" className="aspect-square w-full rounded-full border-4 border-white object-cover shadow-xl" />
                <span key={d.quantity} className="stamp-in absolute -right-1 -top-1 grid size-9 place-items-center rounded-full bg-hot-accent font-bold text-on-hot-accent">{d.quantity}</span>
              </div>
            ))}
            {!lines.length && <p className="display text-2xl text-on-hot">The cloth is empty</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-current/30 pt-5">
          <p aria-live="polite"><span className="display block text-3xl">{money(total, currency)}</span>{lines.reduce((n, d) => n + d.quantity, 0)} on the table</p>
          <AddDish lines={lines} name="Your dastarkhwan" label="Add table to cart" className="btn btn-glow" />
        </div>
      </div>
    </div>
  );
}
