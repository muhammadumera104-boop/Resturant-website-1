"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { send } from "@/lib/client";
import type { OrderType, Selection } from "@/lib/pricing";
import { flyToCart } from "@/components/site/fly";

export type CartLine = Selection & { key: string; slug: string; name: string; image: string; details: string[]; unitPrice: number };
export type Cart = { lines: CartLine[]; type: OrderType; zoneId: string | null; code: string };

const KEY = "tg-cart";
const empty: Cart = { lines: [], type: "DELIVERY", zoneId: null, code: "" };
let raw: string | null | undefined;
let current = empty;
const listeners = new Set<() => void>();

function read(): Cart {
  let text: string | null = null;
  try { text = localStorage.getItem(KEY); } catch {}
  if (text !== raw) {
    raw = text;
    try { current = text ? { ...empty, ...JSON.parse(text) } : empty; } catch { current = empty; }
  }
  return current;
}
export function updateCart(change: (cart: Cart) => Partial<Cart>) {
  const next = { ...read(), ...change(read()) };
  current = next;
  raw = JSON.stringify(next);
  try { localStorage.setItem(KEY, raw); } catch { raw = undefined; }
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => empty);
const never = () => () => {};
/** False during server rendering, so an empty cart is not shown for a moment to someone who has one. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

const same = (a: Selection, b: Selection) => a.productId === b.productId && a.variantId === b.variantId
  && (a.note ?? "") === (b.note ?? "") && [...a.optionIds].sort().join() === [...b.optionIds].sort().join();

export function addLine(line: Omit<CartLine, "key">, replaceKey?: string) {
  if (!replaceKey) flyToCart(line.image);
  updateCart(({ lines }) => {
    const rest = lines.filter((l) => l.key !== replaceKey);
    const twin = rest.find((l) => same(l, line));
    if (twin) return { lines: rest.map((l) => (l === twin ? { ...l, quantity: Math.min(50, l.quantity + line.quantity) } : l)) };
    const fresh = { ...line, key: replaceKey ?? crypto.randomUUID() };
    return { lines: replaceKey ? lines.map((l) => (l.key === replaceKey ? fresh : l)) : [...lines, fresh] };
  });
}
export const setQuantity = (key: string, quantity: number) =>
  updateCart(({ lines }) => ({ lines: quantity < 1 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, quantity } : l)) }));

export type Quote = {
  totals: { subtotal: number; discountTotal: number; taxTotal: number; deliveryFee: number; total: number };
  problems: string[]; codeError: string | null; discountLabel: string | null; etaMinutes: number | null;
  taxRate: number; taxLabel: string; currency: string; lines: { ok: boolean; error: string | null; unitPrice: number; lineTotal: number }[];
};
export const items = (lines: Selection[]) =>
  lines.map(({ productId, variantId, optionIds, quantity, note }) => ({ productId, variantId, optionIds, quantity, note }));

/** Prices always come from the server. The last good answer stays on screen while a new one loads. */
export function useQuote(input: { source: "WEB" | "POS"; type: OrderType; items: Selection[]; code?: string | null; zoneId?: string | null } & Record<string, unknown>) {
  const body = JSON.stringify({ ...input, items: items(input.items) });
  const [state, setState] = useState<{ body: string; quote: Quote | null; error: string | null }>({ body: "", quote: null, error: null });
  const count = input.items.length;
  useEffect(() => {
    if (!count) return;
    let live = true;
    const timer = setTimeout(async () => {
      const result = await send<Quote>("/api/quote", JSON.parse(body));
      if (live) setState((old) => (result.ok ? { body, quote: result.data, error: null } : { body, quote: old.quote, error: result.error }));
    }, 200);
    return () => { live = false; clearTimeout(timer); };
  }, [body, count]);
  return { quote: count ? state.quote : null, error: state.error, loading: count > 0 && state.body !== body };
}
