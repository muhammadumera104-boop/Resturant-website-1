"use client";
import Image from "next/image";
import Link from "next/link";
import { setTemp, useTemp, type Temp } from "./temp-switch";

export type HeroDish = { slug: string; name: string; price: string; cut: string; width: number; height: number };

/** The headline is the switch: the two giant words are the two counters. */
export function Hero({ initial, dishes, about, status }: { initial: Temp; dishes: Record<Temp, HeroDish>; about: string; status: string }) {
  const temp = useTemp(initial);
  const dish = dishes[temp];
  const word = (value: Temp, text: string) => (
    <button type="button" aria-pressed={temp === value} onClick={() => setTemp(value)}
      className={`display world block w-fit text-left text-[clamp(3.6rem,17.5vw,15rem)] uppercase leading-[.92] tracking-[-.03em] transition-[opacity,color] ${temp === value ? "text-glow" : "text-on-world opacity-45 hover:opacity-80"}`}>
      {text}
    </button>
  );
  return (
    <section className="world relative overflow-hidden bg-world text-on-world">
      <div className="wrap relative grid min-h-[calc(100dvh-4rem)] content-center py-8 lg:min-h-[44rem] lg:max-h-[60rem]">
        <h1 className="relative">
          {word("cold", "Thanda")}
          <span className="display my-1 block text-[clamp(1.4rem,4vw,3.2rem)]">lenge ya</span>
          {word("hot", "Garam?")}
        </h1>
        <div className="pointer-events-none relative order-last -mb-8 mt-2 h-[36vh] sm:absolute sm:mb-0 sm:inset-y-0 sm:right-0 sm:mt-0 sm:h-auto sm:w-[48%]">
          <Image key={dish.cut} src={dish.cut} alt="" width={dish.width} height={dish.height} priority sizes="(min-width: 640px) 48vw, 90vw"
            className={`serve absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain drop-shadow-[0_22px_18px_rgb(0_0_0/.35)] sm:left-auto sm:right-4 sm:w-full sm:translate-x-0 ${temp === "cold" ? "object-bottom sm:h-[92%]" : "max-sm:bottom-6 sm:bottom-[9%] sm:h-[82%]"}`} />
        </div>
        <div className="relative mt-6 flex flex-wrap items-end gap-x-10 gap-y-5 sm:max-w-[52%]">
          <p className="max-w-md text-lg font-medium">{about}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/menu" className="btn btn-glow min-h-13! px-7! text-lg">Order now</Link>
            <Link href={`/item/${dish.slug}`} className="btn btn-line min-h-13!">{dish.name}, {dish.price}</Link>
          </div>
          <p className="w-full font-semibold">{status}</p>
        </div>
      </div>
    </section>
  );
}
