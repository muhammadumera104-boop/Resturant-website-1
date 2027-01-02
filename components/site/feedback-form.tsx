"use client";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/lib/client";

const words = ["", "Bad", "Not great", "Fine", "Good", "Loved it"];

export function FeedbackForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return setError("Pick a number of stars first.");
    setBusy(true);
    const result = await send(`/api/orders/${orderId}/feedback`, { rating, comment });
    setBusy(false);
    if (!result.ok) return setError(result.fields?.comment ?? result.error);
    router.refresh();
  }
  return (
    <form onSubmit={save} className="panel grid gap-4 p-5" noValidate>
      <h2 className="text-xl font-bold">How was it?</h2>
      <fieldset>
        <legend className="sr-only">Stars</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="grid size-11 cursor-pointer place-items-center rounded has-focus-visible:outline-2">
              <input type="radio" name="rating" className="sr-only" checked={rating === n} onChange={() => { setRating(n); setError(""); }} aria-label={`${n} stars, ${words[n]}`} />
              <Star aria-hidden className={`size-7 ${n <= rating ? "fill-glow text-glow" : "text-muted"}`} />
            </label>
          ))}
          <span className="ml-2 font-semibold">{words[rating]}</span>
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="comment">What should we know?</label>
        <textarea id="comment" className="field min-h-24" maxLength={600} value={comment} onChange={(e) => setComment(e.target.value)} aria-describedby="comment-hint" />
        <p id="comment-hint" className="hint">The kitchen reads it first. It only appears on the website if the restaurant publishes it.</p>
      </div>
      <p role="status" className="error">{error}</p>
      <button className="btn justify-self-start" disabled={busy}>{busy ? "Sending…" : "Send review"}</button>
    </form>
  );
}
