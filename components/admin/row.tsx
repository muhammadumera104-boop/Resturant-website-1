import { ArrowDown, ArrowUp } from "lucide-react";
import { ActionButton } from "@/components/action-button";

type ToggleProps = { resource: string; id: string; flag: "available" | "active" | "featured" | "published" | "handled"; on: boolean; name: string; words: [on: string, off: string] };

/** Shows the current state; pressing it switches to the other one. */
export const Toggle = ({ resource, id, flag, on, name, words }: ToggleProps) => (
  <ActionButton className={`btn btn-small ${on ? "" : "btn-line"}`} url={`/api/admin/${resource}/${id}`} method="PATCH" body={{ [flag]: !on }} label={`${name}: ${on ? words[0] : words[1]}. Press to change to ${on ? words[1] : words[0]}.`}>
    {on ? words[0] : words[1]}
  </ActionButton>
);

/** Moves one row a step up or down and saves the whole order. */
export function Mover({ resource, ids, index, name }: { resource: "categories" | "products" | "zones"; ids: string[]; index: number; name: string }) {
  const swapped = (to: number) => ids.map((id, i) => (i === index ? ids[to] : i === to ? ids[index] : id));
  return (
    <span className="inline-flex">
      {index > 0 && <ActionButton className="icon-btn" url="/api/admin/reorder" body={{ resource, ids: swapped(index - 1) }} label={`Move ${name} up`}><ArrowUp aria-hidden size={18} /></ActionButton>}
      {index < ids.length - 1 && <ActionButton className="icon-btn" url="/api/admin/reorder" body={{ resource, ids: swapped(index + 1) }} label={`Move ${name} down`}><ArrowDown aria-hidden size={18} /></ActionButton>}
    </span>
  );
}

export const Remove = ({ resource, id, name, goTo, children = "Delete" }: { resource: string; id: string; name: string; goTo?: string; children?: React.ReactNode }) => (
  <ActionButton className="btn btn-bad btn-small" url={`/api/admin/${resource}/${id}`} method="DELETE" confirm={`Delete ${name}? This cannot be undone.`} goTo={goTo} label={`Delete ${name}`}>{children}</ActionButton>
);
