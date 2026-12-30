"use client";
import { useState } from "react";
import { put } from "@vercel/blob/client";
import { Upload } from "lucide-react";
import { send } from "@/lib/client";

/** Sends the photo straight from the browser to Vercel Blob; our server only hands out the pass. */
export function UploadButton({ label, enabled, onDone }: { label: string; enabled: boolean; onDone(photo: { url: string; publicId: string }): void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!enabled) return <p className="hint">Photo upload turns on once a Vercel Blob store is connected to the project.</p>;

  async function upload(file: File) {
    setError("");
    if (file.size > 8_000_000) return setError("That photo is over 8 MB. Choose a smaller one.");
    setBusy(true);
    try {
      const answer = await send<{ pathname: string; pass: string }>("/api/admin/upload");
      if (!answer.ok) return setError(answer.error);
      const photo = await put(answer.data.pathname, file, { access: "public", token: answer.data.pass, contentType: file.type });
      onDone({ url: photo.url, publicId: photo.pathname });
    } catch {
      setError("The photo did not upload. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid gap-2">
      <label className="btn btn-line w-fit cursor-pointer focus-within:outline-2 focus-within:outline-offset-2">
        <Upload aria-hidden size={18} />{busy ? "Uploading…" : label}
        <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
    </div>
  );
}
