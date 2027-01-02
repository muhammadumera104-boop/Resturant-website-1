"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Stepper } from "@/components/option-picker";
import { Totals } from "@/components/totals";
import { money } from "@/lib/format";
import type { OrderType } from "@/lib/pricing";
import type { Zone } from "@/lib/settings";
import { setQuantity, updateCart, useCart, useQuote, useReady, type Quote } from "./cart";

const words: Record<OrderType, string> = { DELIVERY: "Delivery", PICKUP: "Pickup", DINE_IN: "Dine in" };

export function TypeSwitch({ types, type }: { types: OrderType[]; type: OrderType }) {
  return (
    <fieldset>
      <legend className="label text-lg">How do you want it?</legend>
      <div className="flex flex-wrap gap-2">
        {types.map((t) => (
          <label key={t} className={`btn btn-line has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${type === t ? "!bg-coal !text-white" : ""}`}>
            <input type="radio" name="type" className="sr-only" checked={type === t} onChange={() => updateCart(() => ({ type: t }))} />{words[t]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ZonePick({ zones, zoneId, currency, invalid }: { zones: Zone[]; zoneId: string | null; currency: string; invalid?: string }) {
  const zone = zones.find((z) => z.id === zoneId);
  return (
    <div>
      <label className="label" htmlFor="zoneId">Your area</label>
      <select id="zoneId" className="field" value={zone?.id ?? ""} aria-invalid={!!invalid} aria-describedby="zone-hint" onChange={(e) => updateCart(() => ({ zoneId: e.target.value || null }))}>
        <option value="">Choose your area</option>
        {zones.map((z) => <option key={z.id} value={z.id}>{z.name} ({z.fee ? money(z.fee, currency) : "free"})</option>)}
      </select>
      <p id="zone-hint" className={invalid ? "error" : "hint"}>
        {invalid ?? (zone ? [zone.minOrder > 0 && `Smallest order ${money(zone.minOrder, currency)}`, zone.freeAbove !== null && `free delivery from ${money(zone.freeAbove, currency)}`].filter(Boolean).join(", ") : "We deliver only to these areas.")}
      </p>
    </div>
  );
}

export function CodeBox({ code, quote }: { code: string; quote: Quote | null }) {
  const [text, setText] = useState(code);
  return (
    <form className="grid gap-1" onSubmit={(e) => { e.preventDefault(); updateCart(() => ({ code: text.trim().toUpperCase() })); }}>
      <label className="label" htmlFor="code">Promo code</label>
      <div className="flex gap-2">
        <input id="code" className="field uppercase" value={text} onChange={(e) => setText(e.target.value)} maxLength={40} autoComplete="off" aria-describedby="code-state" />
        {code ? <button type="button" className="btn btn-line" onClick={() => { setText(""); updateCart(() => ({ code: "" })); }}>Remove</button> : <button className="btn btn-line">Apply</button>}
      </div>
      <p id="code-state" role="status" className={quote?.codeError ? "error" : "hint text-ok"}>{code && quote ? quote.codeError ?? (quote.totals.discountTotal > 0 ? `${code} applied` : "") : ""}</p>
    </form>
  );
}

export function CartView({ types, zones, currency }: { types: OrderType[]; zones: Zone[]; currency: string }) {
  const cart = useCart();
  const ready = useReady();
  const type = types.includes(cart.type) ? cart.type : types[0] ?? "PICKUP";
  const { quote, error, loading } = useQuote({ source: "WEB", type, items: cart.lines, code: cart.code || null, zoneId: type === "DELIVERY" ? cart.zoneId : null });

  if (!ready) return <p className="py-16 text-muted" role="status">Opening your cart…</p>;
  if (!cart.lines.length) return (
    <div className="grid justify-items-start gap-4 py-10">
      <p className="text-xl">Nothing here yet. Start with something hot, or something cold.</p>
      <div className="flex flex-wrap gap-3"><Link className="btn" href="/menu">See the menu</Link><Link className="btn btn-line" href="/offers">See offers</Link></div>
    </div>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
      <ul className="divide-y divide-line self-start border-y border-line">
        {cart.lines.map((line, i) => {
          const priced = quote?.lines[i];
          return (
            <li key={line.key} className="grid grid-cols-[72px_1fr] gap-4 py-5 sm:grid-cols-[104px_1fr]">
              <div className="relative aspect-square overflow-hidden rounded-md bg-line">{line.image && <Image src={line.image} alt="" fill sizes="104px" className="object-cover" />}</div>
              <div className="min-w-0">
                <div className="flex justify-between gap-3">
                  <h2 className="text-lg font-bold"><Link href={`/item/${line.slug}`}>{line.name}</Link></h2>
                  <p className="font-bold tabular-nums">{money(priced?.ok ? priced.lineTotal : line.unitPrice * line.quantity, currency)}</p>
                </div>
                {line.details.length > 0 && <p className="text-muted">{line.details.join(", ")}</p>}
                {line.note && <p className="text-muted">Note: {line.note}</p>}
                {priced && !priced.ok && <p className="error" role="alert">{priced.error}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Stepper value={line.quantity} onChange={(n) => setQuantity(line.key, n)} label={line.name} />
                  <Link className="link inline-flex min-h-11 items-center px-2" href={`/item/${line.slug}?line=${line.key}`}>Change</Link>
                  <button className="icon-btn" onClick={() => setQuantity(line.key, 0)} aria-label={`Remove ${line.name}`}><Trash2 size={19} /></button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <aside className="grid gap-5 self-start lg:sticky lg:top-28" aria-label="Order summary">
        <TypeSwitch types={types} type={type} />
        {type === "DELIVERY" && <ZonePick zones={zones} zoneId={cart.zoneId} currency={currency} />}
        <CodeBox key={cart.code} code={cart.code} quote={quote} />
        <div className="receipt" aria-busy={loading}>
          {quote ? <Totals totals={quote.totals} currency={currency} taxLabel={quote.taxLabel} taxRate={quote.taxRate} discountLabel={quote.discountLabel} delivery={type === "DELIVERY"} needsArea={!cart.zoneId} />
            : <p>{error ?? "Working out the total…"}</p>}
        </div>
        {quote && quote.problems.length > 0 && <ul className="error grid gap-1" role="alert">{quote.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        {/* On phones the total stays in reach while the list scrolls. */}
        <div className="sticky bottom-0 -mx-5 border-t border-line bg-steel px-5 py-3 lg:static lg:mx-0 lg:border-0 lg:p-0">
          {quote && quote.lines.every((l) => l.ok)
            ? <Link className="btn w-full justify-between" href="/checkout"><span>Go to checkout</span><span className="tabular-nums">{money(quote.totals.total, currency)}</span></Link>
            : <button type="button" className="btn w-full" disabled>{quote ? "Fix the marked dishes first" : "Go to checkout"}</button>}
        </div>
      </aside>
    </div>
  );
}
