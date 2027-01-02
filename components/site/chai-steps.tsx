"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AddDish } from "./add-dish";
import type { ThaliDish } from "./thali";

const steps = [
  { word: "Ubaal", title: "Boil the milk", text: "Doodh patti is milk and leaves together, no water. It stays on the flame until it turns the right brown.", image: "/food/story-flame.jpg", alt: "A high flame under a pan", tone: "bg-hot text-on-hot" },
  { word: "Masala", title: "Crush the spice", text: "Cardamom, cinnamon, clove and fresh ginger go in while the milk is still rising.", image: "/food/masala-chai.jpg", alt: "Masala chai seen from above", tone: "bg-hot text-on-hot" },
  { word: "Gulabi", title: "Wait for the pink", text: "Kashmiri chai gets its colour from the leaf and from patience. Nobody can rush it.", image: "/food/kashmiri-chai.jpg", alt: "A glass of pink Kashmiri chai", tone: "bg-[#33191f] text-white" },
  { word: "Kulhad", title: "Pour it into clay", text: "The clay cup drinks a little of the chai first. That is the smell of rain you notice before the sip.", image: "/food/story-pour.jpg", alt: "Chai being poured into clay cups", tone: "bg-coal text-white" },
  { word: "Chuski", title: "Take the first sip", text: "Pick your cup. It leaves the kitchen when the milk has risen.", image: "/food/doodh-patti.jpg", alt: "A cup of doodh patti", tone: "bg-hot text-on-hot" },
];

export function ChaiSteps({ cups }: { cups: ThaliDish[] }) {
  const [at, setAt] = useState(0);
  const step = steps[at];
  const last = steps.length - 1;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.target as HTMLElement).closest("input, textarea, select, [role=dialog]")) return;
      if (e.key === "ArrowRight") setAt((n) => Math.min(n + 1, last));
      if (e.key === "ArrowLeft") setAt((n) => Math.max(n - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  return (
    <section aria-label="How we make chai" className={`relative isolate h-[calc(100svh-4rem)] min-h-[40rem] overflow-hidden transition-colors duration-700 ${step.tone}`}>
      <div className="chai-glow" aria-hidden />
      <h1 className="sr-only">How we make chai</h1>
      <div key={at} aria-hidden="true" className="step-word display">{step.word}</div>
      <div key={`photo-${at}`} className="step-photo">
        <Image src={step.image} alt={step.alt} fill priority={at === 0} sizes="(min-width: 1024px) 62vw, 100vw" className="object-cover" />
      </div>
      <div className="wrap absolute inset-x-0 bottom-0 flex flex-col gap-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:pb-10">
        <div className="max-w-md" aria-live="polite">
          <p className="font-semibold">Step {at + 1} of {steps.length}</p>
          <h2 className="display mt-1 text-3xl sm:text-4xl">{step.title}</h2>
          <p className="mt-2 text-lg">{step.text}</p>
          {at === last && (
            <div className="mt-4 flex flex-wrap gap-2">
              {cups.map((c) => <AddDish key={c.slug} lines={[c]} name={c.name} label={`${c.name} ${c.price}`} className="btn btn-glow btn-small" />)}
              {!cups.length && <Link href="/menu" className="btn btn-glow">See the menu</Link>}
            </div>
          )}
          {at !== last && <p className="mt-4"><Link href="/menu/chai" className="link">Order chai</Link></p>}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex">
            {steps.map((s, i) => (
              <button key={s.word} type="button" aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === at ? "step" : undefined} onClick={() => setAt(i)} className="grid h-11 w-8 place-items-center">
                <span className={`h-2 rounded-full border border-current transition-all ${i === at ? "w-7 bg-current" : "w-2"}`} />
              </button>
            ))}
          </div>
          <button type="button" className="step-arrow" aria-label="Previous step" disabled={at === 0} onClick={() => setAt(at - 1)}><ArrowLeft /></button>
          <button type="button" className="step-arrow" aria-label="Next step" disabled={at === last} onClick={() => setAt(at + 1)}><ArrowRight /></button>
        </div>
      </div>
    </section>
  );
}
