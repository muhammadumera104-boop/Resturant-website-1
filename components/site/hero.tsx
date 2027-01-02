"use client";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { frontIndex, turnTo } from "@/lib/thali";
import { setTemp, useTemp, type Temp } from "./temp-switch";
import { Thali, type ThaliDish } from "./thali";

/** The headline is the switch: the two giant words are the two counters, and each fills the thali with its own dishes. */
export function Hero({ initial, dishes, about, status }: { initial: Temp; dishes: Record<Temp, ThaliDish[]>; about: string; status: string }) {
  const temp = useTemp(initial);
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const bowls = dishes[temp];
  const dish = bowls[frontIndex(turn, bowls.length || 1)];

  const word = (value: Temp, text: string) => (
    <button type="button" aria-pressed={temp === value} onClick={() => { setTemp(value); setTurn(0); }}
      className={`display world block w-fit text-left text-[clamp(4rem,23vw,8rem)] sm:text-[clamp(4rem,14vw,15rem)] leading-[.86] transition-[opacity,color] ${temp === value ? "text-glow" : "text-on-world opacity-45 hover:opacity-80"}`}>
      {text}
    </button>
  );
  const control = "grid size-11 place-items-center rounded-full border border-white/35 hover:border-white hover:bg-white/10";
  return (
    <section className="under-header world relative overflow-hidden bg-world text-on-world">
      {(["hot", "cold"] as const).map((side) => (
        <Image key={side} src={side === "hot" ? "/food/story-flame.jpg" : "/food/story-pour.jpg"} alt="" fill sizes="100vw" preload={side === initial}
          className={`hero-drift object-cover transition-opacity duration-700 ${temp === side ? "opacity-90" : "opacity-0"}`} />
      ))}
      <div className="hero-shade absolute inset-0" aria-hidden="true" />
      <div className="hero-glow absolute inset-0" aria-hidden="true" />
      <span className={`near ${temp === "hot" ? "near-anise" : "near-lime"} near-br`} aria-hidden="true" />
      <span className="near near-mint near-tr" aria-hidden="true" />
      <div className="wrap relative grid min-h-[calc(100dvh-4rem)] content-start pt-4 sm:content-center sm:py-8 lg:min-h-[44rem] lg:max-h-[60rem]">
        <div className="hero-thali">
          {bowls.length > 0 && <Thali key={temp} spotlight dishes={bowls} turn={turn} onFront={setTurn} lap={paused || held ? 0 : bowls.length * 3.2} onPick={(i) => setTurn(turnTo(turn, i, bowls.length))} />}
        </div>
        <h1 className="hero-words pointer-events-none relative *:pointer-events-auto">
          {word("cold", "Thanda")}
          <span className="display my-1 block w-fit text-[clamp(1.4rem,4vw,3.2rem)]">lenge ya</span>
          {word("hot", "Garam?")}
        </h1>
        <div className="relative z-[2] order-2 mt-3 grid justify-items-start gap-3 sm:mt-5 sm:gap-4 sm:order-none sm:max-w-[42%]">
          <p className="hidden max-w-md font-medium sm:block sm:text-lg">{about}</p>
          {dish && (
            <div className="flex w-full items-center gap-2"
              onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}
              onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)} onBlur={() => setHeld(false)}>
              <button type="button" className={control} aria-label="Previous dish" onClick={() => setTurn(turn - 1)}><ChevronLeft aria-hidden="true" /></button>
              <button type="button" className={control} aria-label={paused ? "Turn the thali by itself" : "Stop the thali turning"} onClick={() => setPaused(!paused)}>
                {paused ? <Play aria-hidden="true" size={18} /> : <Pause aria-hidden="true" size={18} />}
              </button>
              <button type="button" className={control} aria-label="Next dish" onClick={() => setTurn(turn + 1)}><ChevronRight aria-hidden="true" /></button>
              <Link key={dish.slug} href={`/item/${dish.slug}`} className="dish-name ml-2 min-w-0 leading-tight hover:underline">
                <span className="display block truncate text-xl text-glow sm:text-3xl">{dish.name}</span>
                <span className="font-semibold">{dish.price}</span>
              </Link>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/menu" className="btn btn-glow min-h-13! px-7! text-lg">Order now</Link>
            <a href="#apni-thali" className="btn btn-line min-h-13!">Make your own thali</a>
          </div>
          <p className="text-sm">{status}</p>
        </div>
      </div>
    </section>
  );
}
