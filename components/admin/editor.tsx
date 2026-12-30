"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { send } from "@/lib/client";

/** Saves a whole editor at once and keeps the API's own messages. */
export function useSave() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  async function save(url: string, method: string, body: unknown, goTo?: string) {
    setBusy(true);
    setSaved(false);
    const result = await send(url, body, method);
    setBusy(false);
    const fieldTexts = result.ok ? [] : Object.entries(result.fields ?? {}).map(([name, text]) => `${place(name)}: ${text}`);
    setProblems(result.ok ? [] : fieldTexts.length ? fieldTexts : [result.error]);
    if (!result.ok) return;
    setSaved(true);
    if (goTo) router.push(goTo);
    router.refresh();
  }
  return { save, busy, problems, saved };
}

/** "options.0.name" reads as "options 1 name". */
const place = (path: string) => path.split(".").map((p) => (/^\d+$/.test(p) ? String(Number(p) + 1) : p.replace(/([A-Z])/g, " $1").toLowerCase())).join(" ");

export function SaveBar({ state, label = "Save", children }: { state: ReturnType<typeof useSave>; label?: string; children?: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-line bg-paper px-4 py-3">
      <div role="alert">{state.problems.length > 0 && <ul className="error mb-3 grid gap-1">{state.problems.map((p) => <li key={p}>{p}</li>)}</ul>}</div>
      <div className="flex flex-wrap items-center gap-4">
        <button className="btn" disabled={state.busy}>{state.busy ? "Saving…" : label}</button>
        {children}
        <p role="status" className="font-semibold text-ok">{state.saved && "Saved."}</p>
      </div>
    </div>
  );
}

type TextProps = { label: string; value: string; onChange: (value: string) => void; hint?: string; area?: boolean; hideLabel?: boolean; className?: string } & Pick<React.InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode" | "maxLength" | "min" | "placeholder" | "required">;
export function Text({ label, value, onChange, hint, area, hideLabel, className, ...rest }: TextProps) {
  const id = useId();
  const common = { id, value, className: "field", "aria-describedby": hint ? `${id}-hint` : undefined };
  return (
    <div className={className}>
      <label className={hideLabel ? "sr-only" : "label"} htmlFor={id}>{label}</label>
      {area ? <textarea {...common} className="field min-h-28" onChange={(e) => onChange(e.target.value)} maxLength={rest.maxLength} />
        : <input {...common} {...rest} step={rest.type === "number" ? "any" : undefined} onChange={(e) => onChange(e.target.value)} />}
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
    </div>
  );
}

export type Choice = { value: string; label: string };
export function Pick({ label, value, onChange, options, empty, hint, hideLabel, className }: { label: string; value: string; onChange: (value: string) => void; options: Choice[]; empty?: string; hint?: string; hideLabel?: boolean; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label className={hideLabel ? "sr-only" : "label"} htmlFor={id}>{label}</label>
      <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined}>
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
    </div>
  );
}

export const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 shrink-0 accent-world" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>
);

/** Small helpers for a list kept in component state. */
export const swap = <T,>(list: T[], a: number, b: number) => list.map((x, i) => (i === a ? list[b] : i === b ? list[a] : x));
export const patch = <T,>(list: T[], index: number, change: Partial<T>) => list.map((x, i) => (i === index ? { ...x, ...change } : x));
export const drop = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index);
