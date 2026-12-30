"use client";
import { Pencil, Search, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { OptionPicker, Stepper, type Picked } from "@/components/option-picker";
import { useQuote } from "@/components/site/cart";
import { Totals } from "@/components/totals";
import { send } from "@/lib/client";
import { money, typeLabel } from "@/lib/format";
import { defaultSelection, priceLine, startingPrice, type MenuProduct, type OrderType } from "@/lib/pricing";

type Zone = { id: string; name: string; fee: number };
type Line = Picked & { key: string; name: string };
type Found = { id: string; name: string; phone: string | null; email: string; addresses: { line1: string; line2: string | null; zoneId: string | null; instructions: string | null }[] };
type Props = { products: MenuProduct[]; categories: { name: string; slug: string }[]; zones: Zone[]; types: OrderType[]; currency: string; maxDiscount: number | null };

const blank = { customerId: null as string | null, name: "", phone: "", addressLine: "", zoneId: "", instructions: "", tableNo: "", code: "", discountType: "PERCENT" as "PERCENT" | "FIXED", discount: "", tendered: "" };

export function Pos({ products, categories, zones, types, currency, maxDiscount }: Props) {
  const [lines, setLines] = useState<Line[]>([]);
  const [type, setType] = useState<OrderType>(types.find((t) => t !== "DELIVERY") ?? types[0]);
  const [form, setForm] = useState(blank);
  const [payLater, setPayLater] = useState(false);
  const [find, setFind] = useState("");
  const [category, setCategory] = useState("");
  const [picking, setPicking] = useState<{ product: MenuProduct; line?: Line } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: string; number: number; change: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const saleKey = useRef<string | null>(null);

  const set = (change: Partial<typeof blank>) => setForm((old) => ({ ...old, ...change }));
  const off = Number(form.discount);
  const manualDiscount = off > 0 ? { type: form.discountType, value: off } : null;
  const zoneId = type === "DELIVERY" ? form.zoneId || null : null;
  const { quote, error: quoteError, loading } = useQuote({ source: "POS", type, items: lines, code: manualDiscount ? null : form.code || null, zoneId, manualDiscount, customerId: form.customerId });

  const word = find.trim().toLowerCase();
  const shown = products.filter((p) => (word ? `${p.name} ${p.categoryName}`.toLowerCase().includes(word) : !category || p.categorySlug === category));
  const method = type === "DELIVERY" ? "COD" : payLater ? "COUNTER" : "CASH";
  const total = quote?.totals.total ?? 0;
  const change = Number(form.tendered) - total;
  const short = method === "CASH" && form.tendered !== "" && change < 0;

  function open(product: MenuProduct, line?: Line) {
    setPicking({ product, line });
    dialog.current?.showModal();
  }
  function add(product: MenuProduct, picked: Picked, old?: Line) {
    saleKey.current = null;
    setDone(null);
    const line = { ...picked, key: old?.key ?? crypto.randomUUID(), name: product.name };
    setLines((all) => {
      if (old) return all.map((l) => (l.key === old.key ? line : l));
      const same = all.find((l) => l.productId === line.productId && l.variantId === line.variantId && l.note === line.note && [...l.optionIds].sort().join() === [...line.optionIds].sort().join());
      return same ? all.map((l) => (l === same ? { ...l, quantity: Math.min(50, l.quantity + line.quantity) } : l)) : [...all, line];
    });
    dialog.current?.close();
  }
  /** Dishes with nothing to choose go straight to the bill. */
  function tap(product: MenuProduct) {
    if (product.groups.length || product.variants.length > 1) return open(product);
    const selection = defaultSelection(product);
    add(product, { ...selection, details: [], unitPrice: priceLine(product, selection).unitPrice });
  }
  function reset() {
    saleKey.current = null;
    setLines([]); setForm(blank); setPayLater(false); setError(null);
  }
  async function sell(event: React.FormEvent) {
    event.preventDefault();
    if (!quote || busy) return;
    setBusy(true); setError(null);
    // The same key is sent again after a lost connection, so one sale can never be saved twice.
    saleKey.current ??= crypto.randomUUID();
    const result = await send<{ id: string; number: number }>("/api/staff/pos", {
      idempotencyKey: saleKey.current, type, items: lines.map(({ productId, variantId, optionIds, quantity, note }) => ({ productId, variantId, optionIds, quantity, note })),
      code: manualDiscount ? null : form.code, zoneId, manualDiscount, customerId: form.customerId, name: form.name, phone: form.phone, addressLine: type === "DELIVERY" ? form.addressLine : "",
      instructions: form.instructions, tableNo: type === "DINE_IN" ? form.tableNo : "", method, tendered: method === "CASH" && form.tendered !== "" ? Number(form.tendered) : null, expectedTotal: total,
    });
    setBusy(false);
    if (!result.ok) return setError([result.error, ...Object.values(result.fields ?? {})].filter((v, i, all) => all.indexOf(v) === i).join(" "));
    setDone({ ...result.data, change: method === "CASH" && change > 0 ? change : 0 });
    reset();
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
      <section aria-label="Dishes" className="min-w-0">
        <label className="relative block">
          <span className="sr-only">Search dishes</span>
          <Search aria-hidden size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" className="field !pl-11" placeholder="Search dishes" value={find} onChange={(e) => setFind(e.target.value)} />
        </label>
        <div className="no-bar my-3 flex gap-2 overflow-x-auto py-1" role="group" aria-label="Categories">
          {[{ name: "All", slug: "" }, ...categories].map((c) => (
            <button key={c.slug} type="button" aria-pressed={!word && category === c.slug} onClick={() => { setCategory(c.slug); setFind(""); }}
              className={`btn btn-small shrink-0 ${!word && category === c.slug ? "" : "btn-line"}`}>{c.name}</button>
          ))}
        </div>
        {shown.length === 0 && <p className="panel p-6 text-muted">No dish matches “{find || category}”.</p>}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((p) => (
            <li key={p.id}>
              <button type="button" disabled={!p.available} onClick={() => tap(p)} className="panel flex h-full w-full flex-col overflow-hidden text-left enabled:hover:border-ink disabled:opacity-50">
                <span className="relative block h-24 w-full bg-steel">{p.image && <Image src={p.image} alt="" fill sizes="220px" className="object-cover" />}</span>
                <span className="grid flex-1 content-between gap-1 p-3">
                  <span className="font-semibold leading-tight">{p.name}</span>
                  <span className="tabular-nums text-muted">{p.available ? money(startingPrice(p), currency) : "Sold out"}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={sell} className="panel grid gap-4 p-4 xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)] xl:overflow-y-auto" aria-label="Current bill">
        {done && (
          <div role="status" className="rounded-md border-2 border-ok p-3">
            <p className="font-bold">Order {done.number} saved.</p>
            {done.change > 0 && <p className="text-xl font-extrabold">Give back {money(done.change, currency)}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              <a className="btn btn-small" href={`/receipt/${done.id}`} target="_blank" rel="noopener">Print receipt</a>
              <Link className="btn btn-small btn-line" href={`/admin/orders/${done.id}`}>Open order</Link>
            </div>
          </div>
        )}
        <fieldset>
          <legend className="sr-only">Order type</legend>
          <div className="flex flex-wrap gap-2">
            {types.map((t) => (
              <label key={t} className={`btn btn-small has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${type === t ? "" : "btn-line"}`}>
                <input type="radio" name="type" className="sr-only" checked={type === t} onChange={() => setType(t)} />{typeLabel[t]}
              </label>
            ))}
          </div>
        </fieldset>

        {lines.length === 0 ? <p className="py-4 text-muted">Tap a dish to start a bill.</p> : (
          <ul className="grid gap-3">
            {lines.map((line, i) => {
              const product = products.find((p) => p.id === line.productId);
              const priced = quote?.lines[i];
              return (
                <li key={line.key} className="border-b border-line pb-3">
                  <div className="flex justify-between gap-3">
                    <p className="font-semibold">{line.name}</p>
                    <p className="tabular-nums">{money((priced?.unitPrice ?? line.unitPrice) * line.quantity, currency)}</p>
                  </div>
                  {line.details.length > 0 && <p className="hint">{line.details.join(", ")}</p>}
                  {line.note && <p className="hint">Note: {line.note}</p>}
                  {priced && !priced.ok && <p className="error">{priced.error}</p>}
                  <div className="mt-1 flex items-center gap-1">
                    <Stepper value={line.quantity} label={line.name} onChange={(quantity) => { saleKey.current = null; setLines((all) => all.map((l) => (l.key === line.key ? { ...l, quantity } : l))); }} />
                    {product && <button type="button" className="icon-btn ml-auto" aria-label={`Change ${line.name}`} onClick={() => open(product, line)}><Pencil aria-hidden size={18} /></button>}
                    <button type="button" className="icon-btn" aria-label={`Remove ${line.name}`} onClick={() => { saleKey.current = null; setLines((all) => all.filter((l) => l.key !== line.key)); }}><Trash2 aria-hidden size={18} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <CustomerFind chosen={form.customerId ? form.name : null} onClear={() => set({ customerId: null, name: "", phone: "", addressLine: "", zoneId: "", instructions: "" })}
          onChoose={(c) => { const a = c.addresses[0]; set({ customerId: c.id, name: c.name, phone: c.phone ?? "", addressLine: a ? [a.line1, a.line2].filter(Boolean).join(", ") : "", zoneId: a?.zoneId ?? "", instructions: a?.instructions ?? "" }); }} />
        <div className="grid grid-cols-2 gap-3">
          <Box label="Name" value={form.name} onChange={(name) => set({ name })} placeholder="Walk-in" />
          <Box label="Phone" type="tel" value={form.phone} onChange={(phone) => set({ phone })} required={type === "DELIVERY"} />
          {type === "DINE_IN" && <Box label="Table" value={form.tableNo} onChange={(tableNo) => set({ tableNo })} required />}
          {type === "DELIVERY" && (
            <>
              <label className="col-span-2"><span className="label">Area</span>
                <select className="field" required value={form.zoneId} onChange={(e) => set({ zoneId: e.target.value })}>
                  <option value="">Choose an area</option>
                  {zones.map((z) => <option key={z.id} value={z.id}>{z.name} ({money(z.fee, currency)})</option>)}
                </select>
              </label>
              <Box className="col-span-2" label="Address" value={form.addressLine} onChange={(addressLine) => set({ addressLine })} required />
            </>
          )}
          <Box className="col-span-2" label={type === "DELIVERY" ? "Rider instructions" : "Kitchen note"} value={form.instructions} onChange={(instructions) => set({ instructions })} />
        </div>

        <details>
          <summary className="cursor-pointer py-2 font-semibold">Discount or promo code</summary>
          <div className="grid grid-cols-2 gap-3">
            <Box label="Discount" type="number" value={form.discount} onChange={(discount) => set({ discount })} />
            <label><span className="label">Kind</span>
              <select className="field" value={form.discountType} onChange={(e) => set({ discountType: e.target.value as "PERCENT" | "FIXED" })}>
                <option value="PERCENT">Percent</option><option value="FIXED">{currency}</option>
              </select>
            </label>
            {maxDiscount !== null && <p className="hint col-span-2">You can give up to {maxDiscount}% off.</p>}
            <Box className="col-span-2" label="Promo code" value={form.code} onChange={(code) => set({ code: code.toUpperCase() })} disabled={!!manualDiscount} />
            {quote?.codeError && <p className="error col-span-2" role="alert">{quote.codeError}</p>}
          </div>
        </details>

        {lines.length > 0 && (
          <div className="receipt" aria-busy={loading}>
            {quote ? <Totals totals={quote.totals} currency={currency} taxLabel={quote.taxLabel} taxRate={quote.taxRate} discountLabel={quote.discountLabel} delivery={type === "DELIVERY"} needsArea={!form.zoneId} /> : <p>{quoteError ?? "Working out the total…"}</p>}
          </div>
        )}
        {quote && quote.problems.length > 0 && <ul className="error grid gap-1" role="alert">{quote.problems.map((p) => <li key={p}>{p}</li>)}</ul>}

        {type === "DELIVERY" ? <p className="hint">The rider collects cash at the door.</p> : (
          <div className="grid gap-2">
            <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={payLater} onChange={(e) => setPayLater(e.target.checked)} />Customer pays later at the counter</label>
            {!payLater && (
              <>
                <Box label="Cash received" type="number" value={form.tendered} onChange={(tendered) => set({ tendered })} placeholder={total ? `Exact ${total}` : ""} />
                {form.tendered !== "" && total > 0 && <p className={short ? "error" : "text-lg font-bold"} role="status">{short ? `${money(-change, currency)} short` : `Change ${money(change, currency)}`}</p>}
              </>
            )}
          </div>
        )}
        {(error ?? (quote && quoteError)) && <p className="error" role="alert">{error ?? quoteError}</p>}
        <button className="btn" disabled={busy || loading || !quote || !!quoteError || short || quote.problems.length > 0}>
          {busy ? "Saving…" : lines.length === 0 ? "Add a dish first" : method === "CASH" ? `Take ${money(total, currency)} cash` : `Place order, ${money(total, currency)}`}
        </button>
        {lines.length > 0 && <button type="button" className="btn btn-line" onClick={reset}>Clear bill</button>}
      </form>

      <dialog ref={dialog} aria-label={picking?.product.name} onClose={() => setPicking(null)} className="m-auto max-h-[92dvh] w-[min(38rem,calc(100vw-1.5rem))] overflow-y-auto rounded-lg bg-paper p-5 text-ink backdrop:bg-black/60">
        {picking && (
          <>
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-2xl font-extrabold">{picking.product.name}</h2>
              <button type="button" className="icon-btn" aria-label="Close" onClick={() => dialog.current?.close()}><X aria-hidden size={20} /></button>
            </div>
            <OptionPicker key={picking.line?.key ?? picking.product.id} product={picking.product} currency={currency} initial={picking.line} submitLabel={picking.line ? "Update" : "Add"} onSubmit={(picked) => add(picking.product, picked, picking.line)} />
          </>
        )}
      </dialog>
    </div>
  );
}

function Box({ label, className, onChange, type = "text", ...rest }: { label: string; className?: string; onChange(value: string): void } & Omit<React.ComponentProps<"input">, "onChange" | "className">) {
  return (
    <label className={className}><span className="label">{label}</span>
      <input className="field" type={type} {...(type === "number" ? { min: 0, step: "any", inputMode: "decimal" as const } : { maxLength: 300 })} onChange={(e) => onChange(e.target.value)} {...rest} />
    </label>
  );
}

function CustomerFind({ chosen, onChoose, onClear }: { chosen: string | null; onChoose(customer: Found): void; onClear(): void }) {
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Found[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (chosen !== null) return <p className="flex items-center justify-between gap-3"><span>Customer: <strong>{chosen}</strong></span><button type="button" className="btn btn-small btn-line" onClick={onClear}>Remove</button></p>;
  async function look() {
    if (text.trim().length < 2) return setError("Type at least 2 letters or digits.");
    const result = await send<Found[]>(`/api/staff/customers?q=${encodeURIComponent(text.trim())}`, undefined, "GET");
    setError(result.ok ? null : result.error);
    setRows(result.ok ? result.data : null);
  }
  return (
    <div>
      <label className="label" htmlFor="pos-customer">Registered customer</label>
      <div className="flex gap-2">
        <input id="pos-customer" className="field" placeholder="Name, phone or email" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); look(); } }} />
        <button type="button" className="btn btn-line" onClick={look}>Find</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {rows && (rows.length === 0 ? <p className="hint" role="status">Nobody found. Carry on as a walk-in.</p> : (
        <ul className="mt-2 grid gap-1">{rows.map((c) => <li key={c.id}><button type="button" className="w-full rounded-md border border-line p-2 text-left hover:border-ink" onClick={() => { onChoose(c); setRows(null); setText(""); }}><strong>{c.name}</strong> <span className="text-muted">{c.phone ?? c.email}</span></button></li>)}</ul>
      ))}
    </div>
  );
}
