"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { updateCart } from "./cart";

export type Offer = { code: string; title: string; description: string | null; terms: string[] };

/** One offer as a tear-off ticket. Taking it also puts the code in the cart. */
export function OfferCard({ offer }: { offer: Offer }) {
  const [taken, setTaken] = useState(false);
  const take = () => {
    updateCart(() => ({ code: offer.code }));
    navigator.clipboard?.writeText(offer.code).catch(() => {});
    setTaken(true);
  };
  return (
    <article className="ticket" data-taken={taken || undefined}>
      <div className="ticket-body"><h3 className="display text-2xl">{offer.title}</h3>{offer.description && <p className="mt-1">{offer.description}</p>}
        <ul className="mt-2 text-[.95rem] text-muted">{offer.terms.map((t) => <li key={t}>{t}</li>)}</ul></div>
      <div className="ticket-stub">
        <span className="border border-current px-3 py-1.5 font-semibold tabular-nums">{offer.code}</span>
        <button type="button" className="btn btn-small min-h-11! bg-hot! text-on-hot!" onClick={take}>{taken ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}{taken ? "In your cart" : "Use this code"}</button>
      </div>
    </article>
  );
}
