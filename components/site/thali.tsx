import Image from "next/image";
import type { CSSProperties, ReactNode, Ref } from "react";
import { bowlAngle, frontIndex } from "@/lib/thali";
import type { CartLine } from "./cart";

/** A dish as it goes on the thali: a ready cart line in its default size. */
export type ThaliDish = Omit<CartLine, "key"> & { price: string };

/**
 * A steel thali with the dishes in bowls round the rim. `turn` brings a bowl to the front spot (`--front` in the CSS).
 * Hidden from screen readers and the Tab key: every use has real buttons beside it that do the same.
 */
export function Thali({ dishes, turn, onPick, spotlight = false, className = "", children, ref }: {
  dishes: ThaliDish[]; turn: number; onPick: (index: number) => void; spotlight?: boolean; className?: string; children?: ReactNode; ref?: Ref<HTMLDivElement>;
}) {
  const front = frontIndex(turn, dishes.length || 1);
  return (
    <div ref={ref} aria-hidden="true" className={`thali ${spotlight ? "thali-serve" : ""} ${className}`}>
      <div className="thali-middle">{children}</div>
      {dishes.map((dish, i) => (
        <button key={dish.slug} type="button" tabIndex={-1} title={dish.name} onClick={() => onPick(i)}
          className={`bowl ${spotlight && i === front ? "bowl-front" : ""}`} style={{ "--angle": `${bowlAngle(i, turn, dishes.length)}deg` } as CSSProperties}>
          <span className="bowl-dish" data-dish={dish.slug} style={{ "--i": i } as CSSProperties}>
            <Image src={dish.image} alt="" fill sizes="(min-width: 640px) 16vw, 38vw" loading={spotlight ? "eager" : "lazy"} className="object-cover" />
          </span>
        </button>
      ))}
    </div>
  );
}
