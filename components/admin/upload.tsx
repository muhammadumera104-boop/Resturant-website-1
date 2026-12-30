"use client";
import { useState } from "react";
import { Upload } from "lucide-react";
import { send } from "@/lib/client";

/** Sends the photo straight from the browser to Cloudinary; our server only signs the request. */
export function UploadButton({ label, enabled, onDone }: { label: string; enabled: boolean; onDone(photo: { url: string; publicId: string }): void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!enabled) return <p className="hint">Photo upload turns on once the Cloudinary keys are added to the environment settings.</p>;

  async function upload(file: File) {
    setError("");
    if (file.size > 8_000_000) return setError("That photo is over 8 MB. Choose a smaller one.");
    setBusy(true);
    try {
      const signed = await send<{ url: string; fields: Record<string, string> }>("/api/admin/upload");
      if (!signed.ok) return setError(signed.error);
      const form = new FormData();
      for (const [name, value] of Object.entries(signed.data.fields)) form.append(name, String(value));
      form.append("file", file);
      const answer = await fetch(signed.data.url, { method: "POST", body: form });
      const photo = await answer.json();
      if (!answer.ok) return setError(photo?.error?.message ?? "The photo store refused this file.");
      onDone({ url: photo.secure_url, publicId: photo.public_id });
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
