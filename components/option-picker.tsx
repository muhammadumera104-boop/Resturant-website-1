"use client";
import { useId, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { money } from "@/lib/format";
import { defaultSelection, optionBlocked, priceLine, tidyOptions, visibleGroups, type MenuProduct, type Selection } from "@/lib/pricing";

export type Picked = Selection & { details: string[]; unitPrice: number };

export function Stepper({ value, onChange, min = 1, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="inline-flex items-center rounded-md border border-ink/30 bg-white text-ink" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" className="icon-btn" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`One less ${label}`}><Minus size={18} /></button>
      <span className="w-7 text-center font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="icon-btn" disabled={value >= 50} onClick={() => onChange(value + 1)} aria-label={`One more ${label}`}><Plus size={18} /></button>
    </div>
  );
}

const plus = (amount: number, currency: string) => amount === 0 ? "" : `${amount > 0 ? "+" : "−"}${money(Math.abs(amount), currency)}`;

/** The one place a dish is customised: used by the product page and by the POS. */
export function OptionPicker({ product, currency, initial, submitLabel = "Add", disabled, onSubmit }: {
  product: MenuProduct; currency: string; initial?: Selection; submitLabel?: string; disabled?: string; onSubmit: (picked: Picked) => void;
}) {
  const uid = useId();
  const [pick, setPick] = useState<Selection>(() => initial ?? defaultSelection(product));
  const [tried, setTried] = useState(false);
  const groups = visibleGroups(product, pick.variantId, pick.optionIds);
  const line = priceLine(product, pick);
  const change = (next: Partial<Selection>) => setPick((old) => {
    const merged = { ...old, ...next };
    return { ...merged, optionIds: tidyOptions(product, merged.variantId, merged.optionIds) };
  });

  const toggle = (group: (typeof groups)[number], optionId: string) => {
    const chosen = pick.optionIds.includes(optionId);
    if (group.limit === 1 && !chosen) {
      const inGroup = new Set(group.options.map((o) => o.id));
      return change({ optionIds: [...pick.optionIds.filter((id) => !inGroup.has(id)), optionId] });
    }
    // A required single choice can be swapped but not emptied.
    if (group.limit === 1 && group.minSelect === 1) return;
    change({ optionIds: chosen ? pick.optionIds.filter((id) => id !== optionId) : [...pick.optionIds, optionId] });
  };

  const submit = () => {
    if (!line.ok) {
      setTried(true);
      const first = line.errors.find((e) => e.groupId);
      if (first) document.getElementById(`${uid}-${first.groupId}`)?.scrollIntoView({ block: "center" });
      return;
    }
    onSubmit({ ...pick, note: pick.note?.trim() || undefined, unitPrice: line.unitPrice, details: [...(line.variant ? [line.variant.name] : []), ...line.options.map((o) => o.name)] });
  };

  const row = "flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";
  const state = (on: boolean, off: boolean) => on ? "border-ink bg-ink text-white" : off ? "cursor-not-allowed border-line bg-steel text-muted" : "border-ink/25 bg-white hover:border-ink";

  return (
    <form className="grid gap-7 bg-inherit" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
      {product.variants.length > 1 && (
        <fieldset>
          <legend className="label mb-2 text-lg">Size</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {product.variants.map((v) => (
              <label key={v.id} className={`${row} ${state(pick.variantId === v.id, !v.available)}`}>
                <input type="radio" className="sr-only" name={`${uid}-size`} checked={pick.variantId === v.id} disabled={!v.available} onChange={() => change({ variantId: v.id })} />
                <span className="flex-1 font-semibold">{v.name}{!v.available && <span className="font-normal"> · not today</span>}</span>
                <span className="tabular-nums">{plus(v.priceDelta, currency)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {groups.map((group) => {
        const count = group.options.filter((o) => pick.optionIds.includes(o.id)).length;
        const full = group.limit > 1 && count >= group.limit;
        const problem = tried ? line.errors.find((e) => e.groupId === group.id)?.message : undefined;
        const rule = group.limit === 1 ? (group.minSelect ? "Pick one" : "Optional, pick one")
          : group.minSelect === group.limit ? `Pick ${group.limit}` : group.minSelect ? `Pick ${group.minSelect} to ${group.limit}` : `Optional, up to ${group.limit}`;
        return (
          <fieldset key={group.id} id={`${uid}-${group.id}`} aria-describedby={`${uid}-${group.id}-rule`}>
            <legend className="label text-lg">{group.name}</legend>
            <p id={`${uid}-${group.id}-rule`} className={problem ? "error mb-2" : "mb-2 text-muted"} role={problem ? "alert" : undefined}>
              {problem ?? <>{rule}{group.limit > 1 && <span aria-live="polite">. {count} of {group.limit} chosen{full && group.minSelect !== group.limit ? ". Remove one to change." : ""}</span>}</>}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {group.options.map((option) => {
                const on = pick.optionIds.includes(option.id);
                const blocked = optionBlocked(option, pick.optionIds);
                const off = !on && (!option.available || !!blocked || full);
                return (
                  <label key={option.id} className={`${row} ${state(on, off)}`}>
                    <input type={group.limit === 1 && group.minSelect === 1 ? "radio" : "checkbox"} className="sr-only" name={`${uid}-${group.id}`} checked={on} disabled={off} onChange={() => toggle(group, option.id)} />
                    {!(group.limit === 1 && group.minSelect === 1) && (
                      <span className={`grid size-5 shrink-0 place-items-center rounded-sm border ${on ? "border-white" : "border-current"}`} aria-hidden>{on && <Check size={15} strokeWidth={3} />}</span>
                    )}
                    <span className="flex-1 font-semibold">{option.name}{!option.available ? <span className="font-normal"> · not today</span> : blocked ? <span className="font-normal"> · not with this choice</span> : null}</span>
                    <span className="tabular-nums">{plus(option.priceDelta, currency)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      <div>
        <label className="label" htmlFor={`${uid}-note`}>Note for the kitchen</label>
        <input id={`${uid}-note`} className="field" maxLength={200} value={pick.note ?? ""} onChange={(e) => change({ note: e.target.value })} placeholder="Less salt, sauce on the side" />
      </div>

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 border-t border-line bg-inherit px-1 py-3">
        <Stepper value={pick.quantity} onChange={(quantity) => change({ quantity })} label={product.name} />
        <button className="btn flex-1 justify-between whitespace-nowrap px-4" disabled={!!disabled}>
          <span>{disabled ?? submitLabel}</span>
          {!disabled && <span className="tabular-nums">{money(line.lineTotal, currency)}</span>}
        </button>
        {tried && !line.ok && <p className="error w-full" role="alert">{line.errors[0].message}</p>}
      </div>
    </form>
  );
}
