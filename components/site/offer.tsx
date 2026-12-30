"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { updateCart } from "./cart";

export type Offer = { code: string; title: string; description: string | null; terms: string[] };

/** One offer as a ruled row. Taking it also puts the code in the cart. */
export function OfferCard({ offer }: { offer: Offer }) {
  const [taken, setTaken] = useState(false);
  const take = () => {
    updateCart(() => ({ code: offer.code }));
    navigator.clipboard?.writeText(offer.code).catch(() => {});
    setTaken(true);
  };
  return (
    <article className="flex flex-col gap-5 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1"><h3 className="display text-2xl">{offer.title}</h3>{offer.description && <p className="mt-1">{offer.description}</p>}
        <ul className="mt-2 text-[.95rem] text-muted">{offer.terms.map((t) => <li key={t}>{t}</li>)}</ul></div>
      <div className="flex flex-wrap items-center gap-5">
        <span className="border border-current px-3 py-1.5 font-semibold tabular-nums">{offer.code}</span>
        <button type="button" className="btn btn-small min-h-11!" onClick={take}>{taken ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}{taken ? "In your cart" : "Use this code"}</button>
      </div>
    </article>
  );
}
