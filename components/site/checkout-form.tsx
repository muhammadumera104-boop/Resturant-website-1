"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Totals } from "@/components/totals";
import { send } from "@/lib/client";
import { money } from "@/lib/format";
import type { OrderType } from "@/lib/pricing";
import type { Zone } from "@/lib/settings";
import { items, updateCart, useCart, useQuote, useReady } from "./cart";
import { CodeBox, TypeSwitch, ZonePick } from "./cart-view";

type Saved = { id: string; label: string; line: string; zoneId: string | null; instructions: string; isDefault: boolean };

export function CheckoutForm({ types, zones, currency, user, saved }: {
  types: OrderType[]; zones: Zone[]; currency: string; user: { name: string; phone: string }; saved: Saved[];
}) {
  const router = useRouter();
  const cart = useCart();
  const ready = useReady();
  const first = saved.find((a) => a.isDefault) ?? saved[0];
  const [form, setForm] = useState({ name: user.name, phone: user.phone, addressLine: first?.line ?? "", instructions: first?.instructions ?? "", tableNo: "" });
  const [problem, setProblem] = useState<{ error: string; fields?: Record<string, string> } | null>(null);
  const [busy, setBusy] = useState(false);
  // One id per checkout, so a double tap or a retry can never make two orders.
  const orderKey = useRef<string>(undefined);
  const type = types.includes(cart.type) ? cart.type : types[0] ?? "PICKUP";
  const zoneId = cart.zoneId ?? first?.zoneId ?? null;
  const { quote, error, loading } = useQuote({ source: "WEB", type, items: cart.lines, code: cart.code || null, zoneId: type === "DELIVERY" ? zoneId : null });
  const fields = problem?.fields ?? {};

  if (!ready) return <p className="py-16 text-muted" role="status">Opening your order…</p>;
  if (!cart.lines.length && !busy) return <div className="grid justify-items-start gap-4 py-10"><p className="text-xl">Your cart is empty.</p><Link className="btn" href="/menu">See the menu</Link></div>;

  const place = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quote || busy) return;
    const missing: Record<string, string> = {};
    if (type === "DELIVERY" && !zoneId) missing.zoneId = "Choose your area.";
    if (type === "DELIVERY" && form.addressLine.trim().length < 5) missing.addressLine = "Write your house and street.";
    if (Object.keys(missing).length) { setProblem({ error: "Please check the marked fields.", fields: missing }); document.getElementById(Object.keys(missing)[0])?.focus(); return; }
    setBusy(true); setProblem(null);
    orderKey.current ??= crypto.randomUUID();
    const result = await send<{ id: string }>("/api/orders", {
      ...form, idempotencyKey: orderKey.current, type, items: items(cart.lines), code: cart.code || null, zoneId: type === "DELIVERY" ? zoneId : null,
      method: type === "DELIVERY" ? "COD" : "COUNTER", expectedTotal: quote.totals.total,
    });
    if (result.ok) { router.push(`/orders/${result.data.id}?placed=1`); updateCart(() => ({ lines: [], code: "" })); return; }
    setBusy(false);
    // A refused order (not a lost connection) may be corrected and sent as a new one.
    if (result.status >= 400) orderKey.current = undefined;
    if (result.status === 409) router.refresh();
    setProblem(result);
  };
  const field = (name: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} className="field" value={form[name]} onChange={(e) => { setForm({ ...form, [name]: e.target.value }); if (fields[name]) setProblem({ error: problem!.error, fields: { ...fields, [name]: "" } }); }} aria-invalid={!!fields[name]} aria-describedby={`${name}-hint`} {...props} />
      <p id={`${name}-hint`} className={fields[name] ? "error" : "hint"}>{fields[name] || hint}</p>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
      <form id="checkout" className="grid gap-8 self-start" onSubmit={place} noValidate>
        <TypeSwitch types={types} type={type} />
        {type === "DELIVERY" && (
          <section className="grid gap-4" aria-labelledby="where">
            <h2 id="where" className="text-xl font-bold">Where to?</h2>
            {saved.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {saved.map((a) => <button key={a.id} type="button" className={`btn btn-line btn-small min-h-11 ${form.addressLine === a.line ? "!bg-coal !text-white" : ""}`} aria-pressed={form.addressLine === a.line}
                  onClick={() => { setForm({ ...form, addressLine: a.line, instructions: a.instructions }); updateCart(() => ({ zoneId: a.zoneId })); }}>{a.label}</button>)}
              </div>
            )}
            <ZonePick zones={zones} zoneId={zoneId} currency={currency} invalid={zoneId ? undefined : fields.zoneId} />
            {field("addressLine", "House, street, block", { autoComplete: "street-address", maxLength: 300 })}
            {field("instructions", "Directions for the rider", { maxLength: 300, placeholder: "Black gate, ring twice" }, "Optional")}
          </section>
        )}
        {type === "DINE_IN" && field("tableNo", "Table number", { maxLength: 20 }, "Optional. Leave it empty if you are not seated yet.")}
        <section className="grid gap-4 sm:grid-cols-2" aria-labelledby="who">
          <h2 id="who" className="text-xl font-bold sm:col-span-2">Who is it for?</h2>
          {field("name", "Name", { autoComplete: "name", maxLength: 80 })}
          {field("phone", "Phone", { type: "tel", autoComplete: "tel" }, "The rider or the counter will call this number.")}
        </section>
        <section aria-labelledby="pay">
          <h2 id="pay" className="text-xl font-bold">Payment</h2>
          <p className="mt-1">{type === "DELIVERY" ? "Cash on delivery. Pay the rider when the food reaches you." : "Pay at the counter in cash when you collect or sit down."}</p>
        </section>
      </form>

      <aside className="grid gap-4 self-start lg:sticky lg:top-28" aria-label="Review your order">
        <div className="receipt" aria-busy={loading}>
          <div className="flex items-baseline justify-between"><h2 className="text-xl font-bold">Your order</h2><Link className="link" href="/cart">Change</Link></div>
          <hr />
          <ul className="grid gap-2">
            {cart.lines.map((line, i) => (
              <li key={line.key} className="flex justify-between gap-4">
                <span>{line.quantity} × {line.name}{line.details.length > 0 && <span className="block text-[.95rem] text-muted">{line.details.join(", ")}</span>}{line.note && <span className="block text-[.95rem] text-muted">Note: {line.note}</span>}</span>
                <span>{money(quote?.lines[i]?.ok ? quote.lines[i].lineTotal : line.unitPrice * line.quantity, currency)}</span>
              </li>
            ))}
          </ul>
          <hr />
          {quote ? <Totals totals={quote.totals} currency={currency} taxLabel={quote.taxLabel} taxRate={quote.taxRate} discountLabel={quote.discountLabel} delivery={type === "DELIVERY"} needsArea={!zoneId} /> : <p>{error ?? "Working out the total…"}</p>}
          {quote?.etaMinutes != null && <><hr /><p>{type === "DELIVERY" ? "At your door" : "Ready"} in about {quote.etaMinutes} minutes</p></>}
        </div>
        <CodeBox key={cart.code} code={cart.code} quote={quote} />
        {quote && quote.problems.length > 0 && <ul className="error grid gap-1" role="alert">{quote.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        {problem && <p className="error" role="alert">{problem.error}</p>}
        <div className="sticky bottom-0 -mx-5 border-t border-line bg-steel px-5 py-3 lg:static lg:mx-0 lg:border-0 lg:p-0">
          <button form="checkout" className="btn w-full justify-between" disabled={busy || loading || !quote || quote.problems.length > 0}><span>{busy ? "Placing your order…" : "Place order"}</span><span className="tabular-nums">{quote && money(quote.totals.total, currency)}</span></button>
        </div>
      </aside>
    </div>
  );
}
