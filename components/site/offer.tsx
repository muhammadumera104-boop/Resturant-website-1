"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { updateCart } from "./cart";

export type Offer = { code: string; title: string; description: string | null; terms: string[] };

/** A paper coupon. Taking it also puts the code in the cart. */
export function OfferCard({ offer }: { offer: Offer }) {
  const [taken, setTaken] = useState(false);
  const take = () => {
    updateCart(() => ({ code: offer.code }));
    navigator.clipboard?.writeText(offer.code).catch(() => {});
    setTaken(true);
  };
  return (
    <article className="flex flex-col rounded-lg bg-white">
      <div className="flex-1 p-5"><h3 className="text-xl font-bold">{offer.title}</h3>{offer.description && <p className="mt-1">{offer.description}</p>}
        <ul className="mt-3 text-[.95rem] text-muted">{offer.terms.map((t) => <li key={t}>{t}</li>)}</ul></div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-line p-5">
        <span className="display text-xl">{offer.code}</span>
        <button type="button" className="btn btn-small min-h-11!" onClick={take}>{taken ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}{taken ? "In your cart" : "Use this code"}</button>
      </div>
    </article>
  );
}
