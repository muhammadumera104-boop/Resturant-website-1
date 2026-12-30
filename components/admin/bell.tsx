"use client";
import { Bell as Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { send } from "@/lib/client";

type Item = { id: string; title: string; body: string | null; href: string | null; readAt: string | null; createdAt: string };

/** Two short notes. The browser stays silent until the person has clicked somewhere on the page once. */
function chime() {
  try {
    const audio = new AudioContext();
    [880, 1175].forEach((pitch, i) => {
      const note = audio.createOscillator(), volume = audio.createGain(), start = audio.currentTime + i * 0.22;
      note.frequency.value = pitch;
      volume.gain.setValueAtTime(0.3, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      note.connect(volume).connect(audio.destination);
      note.start(start);
      note.stop(start + 0.4);
      if (i) note.onended = () => void audio.close();
    });
  } catch {}
}

export function Bell() {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<{ items: Item[]; unread: number }>({ items: [], unread: 0 });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let latest: string | null = null;
    // Runs in a background tab too: that is when the sound for a new order matters most.
    const load = async () => {
      const result = await send<{ items: Item[]; unread: number }>("/api/notifications", undefined, "GET");
      if (!result.ok) return;
      setData(result.data);
      const newest = result.data.items[0]?.createdAt ?? "";
      if (latest !== null && newest > latest) chime();
      latest = newest;
    };
    void load();
    const timer = setInterval(load, 15_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  async function toggle() {
    setOpen(!open);
    if (!open && data.unread) {
      await send("/api/notifications");
      setData((d) => ({ ...d, unread: 0 }));
    }
  }

  return (
    <div ref={box} className="relative">
      <button type="button" className="icon-btn relative" aria-expanded={open} aria-label={`Notifications, ${data.unread} unread`} onClick={toggle}>
        <Icon aria-hidden size={20} />
        {data.unread > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-hot px-1 text-center text-xs font-bold leading-5 text-on-hot">{data.unread > 99 ? "99+" : data.unread}</span>}
      </button>
      {open && (
        <ul className="absolute right-0 z-40 mt-2 max-h-96 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border border-line bg-paper text-ink shadow-xl">
          {data.items.length === 0 && <li className="p-4 text-muted">Nothing yet. New orders show up here.</li>}
          {data.items.map((n) => (
            <li key={n.id} className="border-b border-line last:border-0">
              <button type="button" className="block w-full p-4 text-left hover:bg-steel" onClick={() => { setOpen(false); if (n.href) router.push(n.href); }}>
                <span className="block font-bold">{!n.readAt && <span className="mr-2 inline-block size-2 rounded-full bg-hot" aria-label="New" />}{n.title}</span>
                {n.body && <span className="block text-sm text-muted">{n.body}</span>}
                <span className="block text-sm text-muted">{new Date(n.createdAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
