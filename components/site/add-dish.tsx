"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { addLine, type CartLine } from "./cart";

/** Adds one or more ready lines to the cart and says so. */
export function AddDish({
  lines,
  label = "Add",
  name,
  className = "btn",
}: {
  lines: Omit<CartLine, "key">[];
  label?: string;
  /** What is being added, for screen readers. */
  name: string;
  className?: string;
}) {
  const [added, setAdded] = useState(0);
  return (
    <button
      type="button"
      className={className}
      disabled={lines.length === 0}
      onClick={() => {
        lines.forEach((line) => addLine(line));
        setAdded((n) => n + 1);
        setTimeout(() => setAdded((n) => n - 1), 1600);
      }}
    >
      {added > 0 ? <Check aria-hidden size={18} /> : <Plus aria-hidden size={18} />}
      <span aria-live="polite">
        {added > 0 ? "Added" : label}
        <span className="sr-only"> {name}</span>
      </span>
    </button>
  );
}
