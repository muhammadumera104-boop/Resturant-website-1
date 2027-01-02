"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";

export type BookPage = { slug: string; name: string; description: string | null; image: string | null; dishes: { slug: string; name: string; price: string }[] };

function Dishes({ page }: { page: BookPage }) {
  return (
    <>
      <ul className="grid gap-3">
        {page.dishes.map((d) => (
          <li key={d.slug}><Link href={`/item/${d.slug}`} className="flex items-baseline gap-2 hover:underline"><span className="font-semibold">{d.name}</span><span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-ink/30" /><span className="whitespace-nowrap">{d.price}</span></Link></li>
        ))}
      </ul>
      <Link href={`/menu/${page.slug}`} className="link mt-6 inline-block font-semibold">All {page.name}</Link>
    </>
  );
}

const Photo = ({ page, className }: { page: BookPage; className: string }) => page.image && <Image src={page.image} alt="" width={600} height={600} sizes="(min-width: 640px) 480px, 90vw" className={`w-full object-cover ${className}`} />;

/** A leaf carries the right page of one spread on its front and the left page of the next on its back. */
export function MenuBook({ pages, name }: { pages: BookPage[]; name: string }) {
  const [turned, setTurned] = useState(0);
  const leaves = pages.length + 1;
  const open = pages[turned - 1];
  const small = pages[Math.min(Math.max(turned, 1), pages.length) - 1];
  const turn = (to: number) => setTurned(Math.min(Math.max(to, 0), leaves));
  const shift = turned === 0 ? "-25%" : turned === leaves ? "25%" : "0%";

  return (
    <div className="mt-10">
      <div className="book hidden sm:block" style={{ "--shift": shift } as CSSProperties}>
        {Array.from({ length: leaves }, (_, i) => {
          const right = pages[i - 1];
          const left = pages[i];
          const flipped = i < turned;
          return (
            <div key={i} className="leaf" style={{ zIndex: flipped ? i : leaves - i, transform: `rotateY(${flipped ? -180 : 0}deg)` }}>
              <div className="leaf-face" inert={turned !== i}>
                {right ? <div className="flex h-full flex-col justify-center p-8 lg:p-12"><Dishes page={right} /></div> : (
                  <button type="button" onClick={() => turn(1)} className="wood-frame block h-full w-full text-left">
                    <span className="book-cover flex h-full flex-col items-center justify-between p-10 text-center text-on-hot"><span className="display book-name text-5xl leading-none lg:text-6xl">{name}</span><span className="khatam" aria-hidden="true" /><span className="text-lg font-bold">Open the menu</span></span>
                  </button>
                )}
              </div>
              <div className="leaf-face leaf-back" inert={turned !== i + 1}>
                {left ? (
                  <div className="flex h-full flex-col"><Photo page={left} className="min-h-0 flex-1" /><div className="p-6 lg:p-8"><h3 className="display text-3xl">{left.name}</h3><p className="mt-2 text-muted">{left.description}</p></div></div>
                ) : <div className="wood-frame h-full"><div className="grid h-full place-items-center bg-hot p-8 text-center text-on-hot"><Link href="/menu" className="btn btn-glow">Order from the full menu</Link></div></div>}
              </div>
            </div>
          );
        })}
      </div>

      <div key={small.slug} className="page-in overflow-hidden rounded-lg bg-paper text-ink sm:hidden">
        <Photo page={small} className="aspect-[4/3]" />
        <div className="p-6"><h3 className="display text-3xl">{small.name}</h3><p className="mb-5 mt-2 text-muted">{small.description}</p><Dishes page={small} /></div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-5">
        <button type="button" className="step-arrow" aria-label="Previous page" disabled={turned === 0} onClick={() => turn(turned - 1)}><ArrowLeft /></button>
        <p className="min-w-40 text-center font-semibold" aria-live="polite">{open ? open.name : turned ? "Back cover" : "Cover"}</p>
        <button type="button" className="step-arrow" aria-label="Next page" disabled={turned === leaves} onClick={() => turn(turned + 1)}><ArrowRight /></button>
      </div>
    </div>
  );
}
