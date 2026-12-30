"use client";
import { ArrowUp, Plus, X } from "lucide-react";
import { useState } from "react";
import { Check, type Choice, drop, patch, Pick, SaveBar, swap, Text, useSave } from "@/components/admin/editor";

export type GroupOption = { key: string; id?: string; name: string; priceDelta: string; available: boolean; isDefault: boolean; requiresOptionId: string };
export type GroupState = { name: string; internalName: string; minSelect: string; maxSelect: string; countFromVariant: boolean; showWhenOptionId: string; options: GroupOption[] };

export function GroupEditor({ id, initial, otherOptions }: { id?: string; initial: GroupState; otherOptions: Choice[] }) {
  const [g, setG] = useState(initial);
  const state = useSave();
  const set = (change: Partial<GroupState>) => setG({ ...g, ...change });
  const option = (i: number, change: Partial<GroupOption>) => set({ options: patch(g.options, i, change) });
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const body = { ...g, minSelect: Number(g.minSelect), maxSelect: Number(g.maxSelect), showWhenOptionId: g.showWhenOptionId || null, options: g.options.map(({ key: _key, ...o }) => ({ ...o, priceDelta: Number(o.priceDelta || 0), requiresOptionId: o.requiresOptionId || null })) };
      void state.save(id ? `/api/admin/modifier-groups/${id}` : "/api/admin/modifier-groups", id ? "PUT" : "POST", body, "/admin/modifiers");
    }}>
      <section className="panel grid p-4 gap-4 sm:grid-cols-2">
        <Text label="What customers see" value={g.name} onChange={(name) => set({ name })} hint="For example: Choose your spice" maxLength={60} required />
        <Text label="Name in this dashboard" value={g.internalName} onChange={(internalName) => set({ internalName })} hint="Must be unique, for example: Spice, karahi" maxLength={60} required />
        <Text label="At least" type="number" min={0} value={g.minSelect} onChange={(minSelect) => set({ minSelect })} hint="0 makes the choice optional. 1 or more makes it required." />
        <Text label="At most" type="number" min={1} value={g.maxSelect} onChange={(maxSelect) => set({ maxSelect })} hint="1 lets customers pick one. More lets them pick several." />
        <Pick label="Show only when this is chosen" value={g.showWhenOptionId} onChange={(showWhenOptionId) => set({ showWhenOptionId })} options={otherOptions} empty="Always show" />
        <Check label="The size decides how many (scoops)" checked={g.countFromVariant} onChange={(countFromVariant) => set({ countFromVariant })} />
      </section>
      <h2 className="mt-8 mb-3 text-xl font-bold">Options</h2>
      <ul className="grid gap-3">
        {g.options.map((o, i) => (
          <li key={o.key} className="panel grid p-4 items-end gap-3 md:grid-cols-[2fr_1fr_2fr_auto]">
            <Text label="Option" value={o.name} onChange={(name) => option(i, { name })} maxLength={60} required />
            <Text label="Extra price" type="number" value={o.priceDelta} onChange={(priceDelta) => option(i, { priceDelta })} />
            <Pick label="Only with" value={o.requiresOptionId} onChange={(requiresOptionId) => option(i, { requiresOptionId })} options={otherOptions} empty="Always offered" />
            <span className="flex">
              <button type="button" className="icon-btn" disabled={i === 0} aria-label={`Move ${o.name || "option"} up`} onClick={() => set({ options: swap(g.options, i, i - 1) })}><ArrowUp aria-hidden size={18} /></button>
              <button type="button" className="icon-btn" aria-label={`Remove ${o.name || "option"}`} onClick={() => set({ options: drop(g.options, i) })}><X aria-hidden size={18} /></button>
            </span>
            <span className="flex flex-wrap gap-x-6 md:col-span-full">
              <Check label="Available" checked={o.available} onChange={(available) => option(i, { available })} />
              <Check label="Chosen at the start" checked={o.isDefault} onChange={(isDefault) => option(i, { isDefault })} />
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-line mt-3" onClick={() => set({ options: [...g.options, { key: crypto.randomUUID(), name: "", priceDelta: "0", available: true, isDefault: false, requiresOptionId: "" }] })}><Plus aria-hidden size={18} />Add option</button>
      <SaveBar state={state} label={id ? "Save choices" : "Create choices"} />
    </form>
  );
}
