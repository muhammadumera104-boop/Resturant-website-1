"use client";
import { Check, Plus, RotateCcw, ShoppingBag, Shuffle, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { money } from "@/lib/format";
import { defaultSelection, optionBlocked, priceLine, startingPrice, tidyOptions, visibleGroups, type MenuProduct } from "@/lib/pricing";
import { maxFlavours, sizeFor } from "@/lib/scoops";
import { addLine } from "./cart";
import { CupPicture, IceCream, pictureOf, plainScoop } from "./ice-cream";

type Group = ReturnType<typeof visibleGroups>[number];
/** Cup or cone: one is always chosen, so picking one replaces the other. */
const isSwap = (g: MenuProduct["groups"][number]) => !g.countFromVariant && g.maxSelect === 1 && g.minSelect === 1;

/** One of cup or cone, at least one flavour, and up to two toppings. */
function surprisePick(groups: Group[], room: number) {
  const next: string[] = [];
  for (const g of groups) {
    const most = g.countFromVariant ? room : Math.min(2, g.limit);
    const least = isSwap(g) || g.countFromVariant ? 1 : 0;
    const count = least + Math.floor(Math.random() * (most - least + 1));
    const pool = g.options.filter((o) => !optionBlocked(o, next)).map((o) => ({ id: o.id, order: Math.random() }));
    next.push(...pool.sort((x, y) => x.order - y.order).slice(0, count).map((o) => o.id));
  }
  return next;
}

/** Curves the wheel and returns the item in the middle. */
function bend(el: HTMLDivElement | null) {
  const height = (el?.firstElementChild as HTMLElement | null)?.offsetHeight;
  if (!el || !height) return 0;
  const middle = el.scrollTop / height;
  [...el.children].forEach((child, i) => {
    const off = Math.abs(i - middle);
    const face = child.firstElementChild as HTMLElement;
    face.style.transform = `translateX(${Math.min(off, 3) ** 2 * 0.28}rem) scale(${1 - Math.min(off, 3) * 0.17})`;
  });
  return Math.min(el.children.length - 1, Math.max(0, Math.round(middle)));
}

/** Turn the wheel, tap + and the ice cream builds up. The size follows the number of scoops, and the cart gets the normal menu item. */
export function ApniIceCream({ product, shakeHref, currency }: { product: MenuProduct; shakeHref: string | null; currency: string }) {
  const flavourGroup = product.groups.find((g) => g.countFromVariant);
  const isFlavour = (id: string) => Boolean(flavourGroup?.options.some((o) => o.id === id));
  const plain = () => defaultSelection(product).optionIds.filter((id) => !isFlavour(id));
  // Kept in the order they were tapped, so the first flavour stays at the bottom.
  const [picked, setPicked] = useState(plain);
  const [added, setAdded] = useState(false);
  const [surprised, setSurprised] = useState(false);
  const firstFlavour = product.groups.filter(isSwap).reduce((n, g) => n + g.options.length, 0);
  const [at, setAt] = useState(firstFlavour);
  const wheel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (wheel.current?.firstElementChild) wheel.current.scrollTop = firstFlavour * (wheel.current.firstElementChild as HTMLElement).offsetHeight;
    bend(wheel.current);
  }, [firstFlavour]);
  const room = maxFlavours(product);
  if (!flavourGroup || !room) return null;

  const scoops = picked.flatMap((id) => flavourGroup.options.filter((o) => o.id === id));
  const size = sizeFor(product, scoops.length);
  const selection = { productId: product.id, variantId: size?.id ?? null, optionIds: tidyOptions(product, size?.id, picked), quantity: 1 };
  const line = priceLine(product, selection);
  // Wheel order: cup or cone, flavours, then toppings.
  const rank = (g: Group) => (isSwap(g) ? 0 : g.countFromVariant ? 1 : 2);
  const groups = visibleGroups(product, size?.id, picked).sort((a, b) => rank(a) - rank(b));
  const extras = groups.filter((g) => g.id !== flavourGroup.id).flatMap((g) => g.options.map((o) => ({ ...o, single: g.limit === 1 }))).filter((o) => picked.includes(o.id));
  const cone = extras.some((o) => /cone/i.test(o.name));
  const toppings = extras.filter((o) => !o.single).map((o) => o.name);
  const details = [...(line.variant ? [line.variant.name] : []), ...line.options.map((o) => o.name)];

  const items = groups.flatMap((group) => {
    const limit = group.countFromVariant ? room : group.limit;
    const count = group.options.filter((o) => picked.includes(o.id)).length;
    return group.options.map((option) => ({ group, option, limit, count, swap: isSwap(group), on: picked.includes(option.id), soldOut: optionBlocked(option, picked), full: !isSwap(group) && count >= limit }));
  });
  const now = items[Math.min(at, items.length - 1)];
  const locked = now.on ? now.swap : now.soldOut || now.full;
  const hint = !scoops.length ? "Turn the wheel, then tap +"
    : !line.ok ? line.errors[0]?.message
    : now.full && !now.on ? `${now.limit} is the most. Take one off to swap.`
    : now.group.countFromVariant && scoops.length < room ? `Room for ${room - scoops.length} more`
    : toppings.length ? "Looking good" : "Now try a topping";

  function change(next: string[], surprise = false) {
    setPicked(next);
    setAdded(false);
    setSurprised(surprise);
  }
  function toggle({ option, group, swap, on }: (typeof items)[number]) {
    if (swap) return change([...picked.filter((id) => !group.options.some((o) => o.id === id)), option.id]);
    change(on ? picked.filter((id) => id !== option.id) : [...picked, option.id]);
  }
  function turnTo(index: number) {
    const child = wheel.current?.children[index] as HTMLElement | undefined;
    if (!child) return;
    wheel.current!.scrollTo({ top: index * child.offsetHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    // From the focused item, not `at`: the wheel may still be turning.
    const from = [...e.currentTarget.children].indexOf(e.target as HTMLElement);
    const next = Math.min(items.length - 1, Math.max(0, from + step));
    (wheel.current?.children[next] as HTMLElement).focus({ preventScroll: true });
    setAt(next);
    turnTo(next);
  }
  return (
    <section id="apni-ice-cream" aria-labelledby="apni-ice-cream-title" className="scroll-mt-16 overflow-hidden bg-cold py-14 text-on-cold lg:py-20">
      <div className="wrap grid items-center gap-x-14 gap-y-7 lg:grid-cols-[1fr_minmax(0,34rem)]">
        <div>
          <h2 id="apni-ice-cream-title" className="display text-4xl sm:text-6xl lg:text-7xl">Apni ice cream banao</h2>
          <p className="mt-3 max-w-md text-lg font-medium">Turn the wheel and tap + to drop it in. Up to {room} flavours, then sauce and toppings.</p>
          {shakeHref && <p className="mt-4">Want to drink it instead? <Link href={shakeHref} className="link">Build your own shake</Link></p>}
        </div>
        <div className="ice-panel w-full rounded-3xl bg-[#fff6e4] p-4 text-ink sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <button type="button" className="icon-btn rounded-full! bg-white" aria-label="Start again" onClick={() => change(plain())}><RotateCcw aria-hidden="true" size={20} /></button>
            <div className="text-right">
              <button type="button" className="btn rounded-full! border-white! bg-white! text-ink! hover:border-ink!" onClick={() => change(surprisePick(groups, room), true)}><Shuffle aria-hidden="true" size={18} />Surprise me</button>
              <p className="mt-2 font-bold">{now.group.name} {!now.swap && <span className="ml-1 rounded-full bg-cold px-2 py-0.5 text-sm text-on-cold">{now.count}/{now.limit}</span>}</p>
            </div>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] sm:grid-cols-[minmax(0,1fr)_8rem]">
            <div className="relative h-[23rem] sm:h-[27rem]">
              <IceCream scoops={scoops} toppings={toppings} cone={cone} stagger={surprised} label={scoops.length ? `Your ice cream: ${details.join(", ")}` : `An empty ${cone ? "cone" : "cup"}`} />
            </div>
            <div ref={wheel} role="toolbar" aria-orientation="vertical" aria-label="Ice cream choices" className="ice-wheel" onKeyDown={onKey} onScroll={(e) => setAt(bend(e.currentTarget))}>
              {items.map((item, i) => {
                const { option, on, swap, soldOut } = item;
                const picture = pictureOf(option.name) ?? (item.group.countFromVariant ? plainScoop : null);
                const middle = item === now;
                return (
                  <button key={option.id} type="button" tabIndex={middle ? 0 : -1} aria-pressed={on} aria-disabled={middle ? locked : undefined}
                    aria-label={`${option.name}${soldOut ? ", sold out" : option.priceDelta > 0 ? `, ${money(option.priceDelta, currency)} extra` : ""}`}
                    onClick={() => { if (!middle) turnTo(i); else if (!locked) toggle(item); }}>
                    <span className={`relative grid size-20 place-items-center rounded-full border-4 transition-colors ${on && !swap ? "bg-bad text-white" : "bg-white"} ${middle ? "border-cold" : "border-transparent"} ${soldOut ? "opacity-40" : ""}`}>
                      {on && !swap ? <><Trash2 aria-hidden="true" size={26} /><span aria-hidden="true" className="absolute -top-1 -left-1 rounded-full bg-ink px-1.5 text-xs font-bold">1×</span></>
                        : picture ? <span aria-hidden="true" className="size-14 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${picture})` }} />
                        : /cup/i.test(option.name) ? <CupPicture /> : <span aria-hidden="true" className="display text-2xl">{option.name[0]}</span>}
                      {on && swap && <span aria-hidden="true" className="absolute -top-1 -left-1 rounded-full bg-cold p-0.5 text-on-cold"><Check size={16} /></span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex min-h-24 items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="display text-3xl sm:text-4xl">{now.option.name}</p>
              <p className="mt-1 font-medium text-muted">{now.soldOut ? "Sold out" : now.option.priceDelta > 0 ? `+${money(now.option.priceDelta, currency)}` : "Included"}{now.on && ", in your ice cream"}</p>
            </div>
            <button type="button" disabled={locked} onClick={() => toggle(now)} aria-label={`${now.on && !now.swap ? "Take off" : "Add"} ${now.option.name}`}
              className={`grid size-16 shrink-0 place-items-center rounded-full text-white transition-[background-color,transform] active:scale-90 disabled:opacity-40 ${now.on && !now.swap ? "bg-bad" : "bg-cold text-on-cold"}`}>
              {now.on ? now.swap ? <Check aria-hidden="true" size={30} /> : <X aria-hidden="true" size={30} /> : <Plus aria-hidden="true" size={32} />}
            </button>
          </div>
          <p role="status" className="mt-2 min-h-7 font-semibold">
            {added ? <>Your ice cream is in the cart. <Link href="/cart" className="link">Open cart</Link></> : hint}
          </p>
          <button type="button" className="btn mt-2 min-h-14! w-full rounded-full! border-cold! bg-cold! text-lg text-on-cold! enabled:hover:border-ink! enabled:hover:bg-ink! enabled:hover:text-white!" disabled={!line.ok}
            onClick={() => { addLine({ ...selection, slug: product.slug, name: product.name, image: product.image ?? "", details, unitPrice: line.unitPrice }); change(plain()); setAdded(true); }}>
            <ShoppingBag aria-hidden="true" size={20} />
            {scoops.length ? `Add to cart, ${money(line.unitPrice, currency)}` : `Pick a flavour, from ${money(startingPrice(product), currency)}`}
          </button>
        </div>
      </div>
    </section>
  );
}
