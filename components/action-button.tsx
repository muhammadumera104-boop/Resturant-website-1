"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/lib/client";

type Props = { url: string; body?: unknown; method?: string; confirm?: string; goTo?: string; className?: string; label?: string; done?: string; children: React.ReactNode };

/** A button that calls one API route and refreshes the page; anything hard to undo passes `confirm`. */
export function ActionButton({ url, body, method = "POST", confirm: question, goTo, className = "btn", label, done, children }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  async function run() {
    if (question && !window.confirm(question)) return;
    setBusy(true);
    setMessage(null);
    const result = await send(url, body, method);
    setBusy(false);
    if (!result.ok) return setMessage({ ok: false, text: result.error });
    if (done) setMessage({ ok: true, text: done });
    if (goTo) router.push(goTo);
    router.refresh();
  }
  return (
    <span className="inline-flex flex-col gap-1">
      <button type="button" className={className} disabled={busy} aria-label={label} onClick={run}>{children}</button>
      {message && <span role="status" className={message.ok ? "text-sm font-semibold text-ok" : "error"}>{message.text}</span>}
    </span>
  );
}
