"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { OptionPicker, type Picked } from "@/components/option-picker";
import type { MenuProduct } from "@/lib/pricing";
import { addLine, useCart, useReady } from "./cart";

export function ItemOrder({ product, currency }: { product: MenuProduct; currency: string }) {
  const router = useRouter();
  const lineKey = useSearchParams().get("line");
  const cart = useCart();
  const ready = useReady();
  const [added, setAdded] = useState(0);
  const editing = lineKey ? cart.lines.find((l) => l.key === lineKey && l.productId === product.id) : undefined;

  const submit = (picked: Picked) => {
    addLine({ ...picked, slug: product.slug, name: product.name, image: product.image ?? "" }, editing?.key);
    if (editing) router.push("/cart");
    else setAdded((n) => n + picked.quantity);
  };

  return (
    <>
      {/* The key remounts the picker once the saved cart line is readable in the browser. */}
      <OptionPicker key={ready && editing ? editing.key : "new"} product={product} currency={currency} initial={editing}
        submitLabel={editing ? "Save changes" : "Add to cart"} disabled={product.available ? undefined : "Sold out today"} onSubmit={submit} />
      <p className="min-h-7" role="status">
        {added > 0 && <>{added} in your cart. <Link className="link" href="/cart">See the cart</Link> or <Link className="link" href="/menu">keep browsing</Link>.</>}
      </p>
    </>
  );
}
