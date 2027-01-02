"use client";
import { useSyncExternalStore } from "react";

export type Temp = "hot" | "cold";
const listeners = new Set<() => void>();
const read = (): Temp => (document.documentElement.dataset.temp === "cold" ? "cold" : "hot");
export function setTemp(temp: Temp) {
  document.documentElement.dataset.temp = temp;
  document.cookie = `temp=${temp};path=/;max-age=31536000;samesite=lax`;
  listeners.forEach((l) => l());
}
export const useTemp = (initial: Temp) =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => initial);

/** The question every host asks. It recolours the page and sorts the menu. */
export function TempSwitch({ initial, className = "inline-flex" }: { initial: Temp; className?: string }) {
  const temp = useTemp(initial);
  return (
    <div role="group" aria-label="Thanda or garam" className={`rounded-md bg-coal p-1 ${className}`}>
      {([["cold", "Thanda", "bg-cold-accent text-on-cold-accent"], ["hot", "Garam", "bg-hot-accent text-on-hot-accent"]] as const).map(([value, text, on]) => (
        <button key={value} type="button" aria-pressed={temp === value} onClick={() => setTemp(value)}
          className={`min-h-9 rounded px-3 text-sm font-bold transition-colors ${temp === value ? on : "text-white hover:bg-white/15"}`}>
          {text}
        </button>
      ))}
    </div>
  );
}
