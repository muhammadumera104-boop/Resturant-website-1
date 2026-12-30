"use client";
import { X } from "lucide-react";
import { useRef, type ComponentProps } from "react";
import { ApiForm } from "@/components/api-form";

type Props = { trigger: React.ReactNode; title: string; className?: string; label?: string; lead?: string; form: ComponentProps<typeof ApiForm> };

/** Native dialog holding one ApiForm, so every "add" and "edit" in the back office works the same way. */
export function FormDialog({ trigger, title, className = "btn", label, lead, form }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className} aria-label={label} onClick={() => box.current?.showModal()}>{trigger}</button>
      <dialog ref={box} aria-label={title} className="m-auto max-h-[92dvh] w-[min(42rem,calc(100vw-1.5rem))] overflow-y-auto rounded-lg bg-paper p-5 text-left text-base font-normal text-ink backdrop:bg-black/60 sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-extrabold">{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={() => box.current?.close()}><X aria-hidden size={20} /></button>
        </div>
        {lead && <p className="mb-4 text-muted">{lead}</p>}
        <ApiForm {...form} onDone={() => box.current?.close()} />
      </dialog>
    </>
  );
}
