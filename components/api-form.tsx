"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { send } from "@/lib/client";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "url" | "number" | "date" | "datetime-local" | "color" | "textarea" | "select" | "checkbox";
  value?: string | number | boolean | null;
  hint?: string;
  options?: { value: string; label: string }[];
  autoComplete?: string;
  maxLength?: number;
  step?: string;
  required?: boolean;
  wide?: boolean;
};

type Props = {
  url: string;
  method?: string;
  fields: Field[];
  submit: string;
  /** Values sent along that the person does not edit. */
  extra?: Record<string, unknown>;
  success?: string;
  /** Internal path to open after success; "home" follows the address the API answers with. */
  goTo?: string;
  clear?: boolean;
  columns?: boolean;
  onDone?: () => void;
  children?: React.ReactNode;
};

/** One form for every simple record: the API's zod schema validates it, and field errors land beside their field. */
export function ApiForm({ url, method = "POST", fields, submit, extra, success, goTo, clear, columns, onDone, children }: Props) {
  const router = useRouter();
  const formId = useId(); // the same form can appear several times on one page
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<Record<string, unknown>>({
    defaultValues: Object.fromEntries(fields.map((f) => [f.name, f.value ?? (f.type === "checkbox" ? false : "")])),
  });

  const save = handleSubmit(async (values) => {
    setMessage(null);
    const body: Record<string, unknown> = { ...extra };
    for (const f of fields) {
      const v = values[f.name];
      body[f.name] = f.type === "number" ? (v === "" || v === null ? undefined : Number(v)) : f.type === "datetime-local" ? (v ? new Date(String(v)).toISOString() : null) : v;
    }
    const result = await send<{ home?: string }>(url, body, method);
    if (!result.ok) {
      const faults = Object.entries(result.fields ?? {});
      const shown = faults.filter(([name]) => fields.some((f) => f.name === name));
      for (const [name, text] of shown) setError(name, { message: text }, { shouldFocus: true });
      // Someone else got there first: show what is taken now.
      if (result.status === 409) router.refresh();
      // Already said next to the field: do not say it twice.
      return shown.length && shown.length === faults.length ? undefined : setMessage({ ok: false, text: result.error });
    }
    if (goTo) {
      router.push(goTo === "home" ? result.data.home ?? "/" : goTo);
      return router.refresh();
    }
    if (clear) reset();
    if (success) setMessage({ ok: true, text: success });
    router.refresh();
    onDone?.();
  });

  return (
    <form onSubmit={save} noValidate className={columns ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
      {fields.map((f) => {
        const id = `${formId}-${f.name}`;
        const error = errors[f.name]?.message as string | undefined;
        const common = { id, "aria-invalid": !!error, "aria-describedby": `${id}-hint`, ...register(f.name) };
        const wide = f.wide || f.type === "textarea" ? "sm:col-span-full" : "";
        const note = (error || f.hint) && <p id={`${id}-hint`} className={error ? "error" : "hint"}>{error ?? f.hint}</p>;
        if (f.type === "checkbox")
          return <div key={f.name} className={wide}><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-world" {...common} />{f.label}</label>{note}</div>;
        return (
          <div key={f.name} className={wide}>
            <label className="label" htmlFor={id}>{f.label}</label>
            {f.type === "textarea" ? <textarea className="field min-h-28" maxLength={f.maxLength} {...common} />
              : f.type === "select" ? <select className="field" {...common}>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
              : <input className="field" type={f.type ?? "text"} autoComplete={f.autoComplete} maxLength={f.maxLength} step={f.type === "number" ? f.step ?? "any" : undefined} {...common} />}
            {note}
          </div>
        );
      })}
      {children && <div className="sm:col-span-full">{children}</div>}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-full">
        <button className="btn" disabled={isSubmitting}>{isSubmitting ? "Please wait…" : submit}</button>
        <p role="status" className={message?.ok ? "font-semibold text-ok" : "error"}>{message?.text}</p>
      </div>
    </form>
  );
}
