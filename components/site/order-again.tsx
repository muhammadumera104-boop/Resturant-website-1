"use client";
import { useRouter } from "next/navigation";
import { addLine, type CartLine } from "./cart";

/** Fills the cart from an old order. The cart prices it again, so today's prices and sold-out dishes apply. */
export function OrderAgain({ lines }: { lines: Omit<CartLine, "key">[] }) {
  const router = useRouter();
  return (
    <button type="button" className="btn" onClick={() => { lines.forEach((line) => addLine(line)); router.push("/cart"); }}>Order again</button>
  );
}
