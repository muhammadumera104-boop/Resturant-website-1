"use client";
import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import type { CartLine } from "./cart";

/** A dish as it goes on the thali: a ready cart line in its default size. */
export type ThaliDish = Omit<CartLine, "key"> & { price: string };

/**
 * An engraved thali that keeps turning with the dishes in bowls round the rim: one full round every `lap` seconds, 0 to hold still.
 * `turn` brings a bowl to the front spot (`--front` in the CSS), and `onFront` reports the turn as bowls arrive there.
 * Hidden from screen readers and the Tab key: every use has real buttons beside it that do the same.
 */
export function Thali({ dishes, turn = 0, lap, onFront, onPick, spotlight = false, className = "", children, ref }: {
  dishes: ThaliDish[]; turn?: number; lap: number; onFront?: (turn: number) => void; onPick: (index: number) => void;
  spotlight?: boolean; className?: string; children?: ReactNode; ref?: RefObject<HTMLDivElement | null>;
}) {
  const own = useRef<HTMLDivElement>(null);
  const tray = ref ?? own;
  const step = 360 / (dishes.length || 1);
  const spin = useRef({ at: 0, to: 0, turn: 0 });

  useEffect(() => {
    if (turn !== spin.current.turn) Object.assign(spin.current, { turn, to: turn * step });
  }, [turn, step]);

  useEffect(() => {
    const el = tray.current!;
    const s = spin.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, last = 0;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (lap && !still) s.to += (dt * 360) / lap;
      s.at = still ? s.to : s.at + (s.to - s.at) * (1 - Math.exp(-dt * 5));
      el.style.setProperty("--spin", `${s.at.toFixed(3)}deg`);
      const nearest = Math.round(s.at / step);
      if (onFront && nearest !== s.turn && Math.abs(s.to - s.at) < step * 0.4) onFront((s.turn = nearest));
      frame = requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(draw); }
    });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, [tray, lap, step, onFront]);

  return (
    <div ref={tray} aria-hidden="true" className={`thali ${spotlight ? "thali-serve" : ""} ${className}`}>
      <div className="thali-middle">{children}</div>
      {dishes.map((dish, i) => (
        <button key={dish.slug} type="button" tabIndex={-1} title={dish.name} onClick={() => onPick(i)}
          className="bowl" style={{ "--angle": `${i * step}deg` } as CSSProperties}>
          <span className="bowl-dish" data-dish={dish.slug} style={{ "--i": i } as CSSProperties}>
            <Image src={dish.image} alt="" fill sizes="(min-width: 640px) 16vw, 38vw" loading={spotlight ? "eager" : "lazy"} className="object-cover" />
          </span>
        </button>
      ))}
    </div>
  );
}
