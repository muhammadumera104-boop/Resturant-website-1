"use client";
import Image from "next/image";
import { useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Check, drop, patch, Pick, SaveBar, swap, Text, useSave, type Choice } from "./editor";
import { UploadButton } from "./upload";

export type ProductState = {
  categoryId: string; name: string; description: string; basePrice: string; discountedPrice: string; temperature: string; prepMinutes: string; dietary: string;
  available: boolean; featured: boolean; seasonal: boolean;
  images: { key: string; url: string; publicId: string | null; alt: string; credit: string | null }[];
  variants: { key: string; id?: string; name: string; priceDelta: string; selectionCount: string; isDefault: boolean; available: boolean }[];
  groupIds: string[];
  recipe: { key: string; ingredientId: string; variantId: string; quantity: string }[];
};

const temperatures: Choice[] = [{ value: "HOT", label: "Garam (hot counter)" }, { value: "COLD", label: "Thanda (cold counter)" }, { value: "BOTH", label: "Both counters" }];
const strip = <T extends { key: string }>({ key: _key, ...rest }: T) => rest;

export function ProductEditor({ id, initial, categories, groups, ingredients, uploads }: { id?: string; initial: ProductState; categories: Choice[]; groups: Choice[]; ingredients: (Choice & { unit: string })[]; uploads: boolean }) {
  const [p, setP] = useState(initial);
  const state = useSave();
  const set = <K extends keyof ProductState>(name: K, value: ProductState[K]) => setP((old) => ({ ...old, [name]: value }));
  const sizes = initial.variants.filter((v) => v.id && p.variants.some((now) => now.id === v.id)).map((v) => ({ value: v.id!, label: v.name }));

  const body = () => ({
    ...p,
    dietary: p.dietary.split(",").map((d) => d.trim()).filter(Boolean),
    images: p.images.map(strip), variants: p.variants.map(strip),
    recipe: p.recipe.map((r) => ({ ...strip(r), variantId: r.variantId || null })),
  });

  return (
    <form className="grid gap-8" onSubmit={(e) => { e.preventDefault(); state.save(id ? `/api/admin/products/${id}` : "/api/admin/products", id ? "PUT" : "POST", body(), id ? undefined : "/admin/products"); }}>
      <section className="panel grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Text className="sm:col-span-2" label="Dish name" value={p.name} onChange={(v) => set("name", v)} required maxLength={80} />
        <Pick label="Category" value={p.categoryId} onChange={(v) => set("categoryId", v)} options={categories} />
        <Pick label="Counter" value={p.temperature} onChange={(v) => set("temperature", v)} options={temperatures} />
        <Text className="sm:col-span-2 lg:col-span-4" label="Description" value={p.description} onChange={(v) => set("description", v)} area required maxLength={600} />
        <Text label="Price" type="number" min={0} value={p.basePrice} onChange={(v) => set("basePrice", v)} required />
        <Text label="Sale price" type="number" min={0} value={p.discountedPrice} onChange={(v) => set("discountedPrice", v)} hint="Leave empty for no sale" />
        <Text label="Minutes to prepare" type="number" min={1} value={p.prepMinutes} onChange={(v) => set("prepMinutes", v)} required />
        <Text label="Dietary notes" value={p.dietary} onChange={(v) => set("dietary", v)} hint="Separate with commas: Halal, Vegetarian" />
        <div className="flex flex-wrap gap-6 sm:col-span-2 lg:col-span-4">
          <Check label="On sale now" checked={p.available} onChange={(v) => set("available", v)} />
          <Check label="Feature on the home page" checked={p.featured} onChange={(v) => set("featured", v)} />
          <Check label="Seasonal special" checked={p.seasonal} onChange={(v) => set("seasonal", v)} />
        </div>
      </section>

      <section className="grid gap-3" aria-labelledby="photos">
        <h2 id="photos" className="text-xl font-bold">Photos</h2>
        <p className="hint">The first photo is the one customers see on the menu.</p>
        <ul className="grid gap-3">
          {p.images.map((image, i) => (
            <li key={image.key} className="panel flex flex-wrap items-end gap-3 p-4">
              <Image src={image.url} alt="" width={88} height={88} className="size-22 rounded-lg object-cover" />
              <Text className="min-w-48 flex-1" label="What the photo shows" value={image.alt} onChange={(alt) => set("images", patch(p.images, i, { alt }))} required maxLength={160} />
              <Moves list={p.images} index={i} onChange={(images) => set("images", images)} name={`photo ${i + 1}`} />
            </li>
          ))}
        </ul>
        <UploadButton label="Upload a photo" enabled={uploads} onDone={(photo) => setP((old) => ({ ...old, images: [...old.images, { key: crypto.randomUUID(), ...photo, alt: old.name, credit: null }] }))} />
      </section>

      <section className="grid gap-3" aria-labelledby="sizes">
        <h2 id="sizes" className="text-xl font-bold">Sizes</h2>
        <p className="hint">Leave empty when the dish comes in one size. The extra is added to the price above.</p>
        <ul className="grid gap-3">
          {p.variants.map((v, i) => (
            <li key={v.key} className="panel grid items-end gap-3 p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
              <Text label="Size" value={v.name} onChange={(name) => set("variants", patch(p.variants, i, { name }))} required maxLength={60} />
              <Text label="Extra price" type="number" value={v.priceDelta} onChange={(priceDelta) => set("variants", patch(p.variants, i, { priceDelta }))} required />
              <Text label="Choices allowed" type="number" min={1} value={v.selectionCount} onChange={(selectionCount) => set("variants", patch(p.variants, i, { selectionCount }))} hint="E.g. 2 scoops = 2" />
              <Moves list={p.variants} index={i} onChange={(variants) => set("variants", variants)} name={v.name || `size ${i + 1}`} />
              <div className="flex flex-wrap gap-6 md:col-span-4">
                <Check label="Picked by default" checked={v.isDefault} onChange={(on) => set("variants", p.variants.map((x, n) => ({ ...x, isDefault: n === i && on })))} />
                <Check label="Available" checked={v.available} onChange={(available) => set("variants", patch(p.variants, i, { available }))} />
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-line w-fit" onClick={() => set("variants", [...p.variants, { key: crypto.randomUUID(), name: "", priceDelta: "0", selectionCount: "", isDefault: !p.variants.length, available: true }])}>Add a size</button>
      </section>

      <section className="grid gap-3" aria-labelledby="choices">
        <h2 id="choices" className="text-xl font-bold">Choices and add-ons</h2>
        <p className="hint">Customers see these in this order. Edit the sets themselves under Choices.</p>
        <ol className="grid gap-2">
          {p.groupIds.map((groupId, i) => {
            const label = groups.find((g) => g.value === groupId)?.label ?? "Removed set";
            return <li key={groupId} className="panel flex items-center gap-3 px-4 py-2"><span className="flex-1">{label}</span><Moves list={p.groupIds} index={i} onChange={(ids) => set("groupIds", ids)} name={label} /></li>;
          })}
        </ol>
        <Pick className="max-w-md" label="Add a set of choices" value="" empty="Pick a set" options={groups.filter((g) => !p.groupIds.includes(g.value))} onChange={(v) => v && set("groupIds", [...p.groupIds, v])} />
      </section>

      <section className="grid gap-3" aria-labelledby="recipe">
        <h2 id="recipe" className="text-xl font-bold">Recipe</h2>
        <p className="hint">Each sale takes these amounts out of stock. A new size must be saved before you can give it its own recipe.</p>
        <ul className="grid gap-3">
          {p.recipe.map((r, i) => (
            <li key={r.key} className="panel grid items-end gap-3 p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
              <Pick label="Ingredient" value={r.ingredientId} onChange={(ingredientId) => set("recipe", patch(p.recipe, i, { ingredientId }))} options={ingredients} />
              <Text label={`Amount (${ingredients.find((x) => x.value === r.ingredientId)?.unit ?? "units"})`} inputMode="decimal" value={r.quantity} onChange={(quantity) => set("recipe", patch(p.recipe, i, { quantity }))} required />
              <Pick label="For size" value={r.variantId} onChange={(variantId) => set("recipe", patch(p.recipe, i, { variantId }))} empty="Every size" options={sizes} />
              <button type="button" className="icon-btn" aria-label="Remove ingredient" onClick={() => set("recipe", drop(p.recipe, i))}><Trash2 aria-hidden size={18} /></button>
            </li>
          ))}
        </ul>
        {ingredients.length > 0 && <button type="button" className="btn btn-line w-fit" onClick={() => set("recipe", [...p.recipe, { key: crypto.randomUUID(), ingredientId: ingredients[0].value, variantId: "", quantity: "" }])}>Add an ingredient</button>}
      </section>
      <SaveBar state={state} label={id ? "Save dish" : "Add dish"} />
    </form>
  );
}

function Moves<T>({ list, index, onChange, name }: { list: T[]; index: number; onChange(list: T[]): void; name: string }) {
  return (
    <div className="flex">
      <button type="button" className="icon-btn" disabled={index === 0} aria-label={`Move ${name} up`} onClick={() => onChange(swap(list, index, index - 1))}><ArrowUp aria-hidden size={18} /></button>
      <button type="button" className="icon-btn" disabled={index === list.length - 1} aria-label={`Move ${name} down`} onClick={() => onChange(swap(list, index, index + 1))}><ArrowDown aria-hidden size={18} /></button>
      <button type="button" className="icon-btn" aria-label={`Remove ${name}`} onClick={() => onChange(drop(list, index))}><Trash2 aria-hidden size={18} /></button>
    </div>
  );
}
