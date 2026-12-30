import Link from "next/link";
import { Logo } from "@/components/logo";
import { clock } from "@/lib/format";
import type { Settings } from "@/lib/settings";
import { Drip } from "./strips";

export const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Days with the same times are joined: "Monday to Thursday, 12:00 pm to 1:00 am". */
export function Hours({ hours }: { hours: Settings["hours"] }) {
  const week = [1, 2, 3, 4, 5, 6, 0].flatMap((d) => hours.filter((h) => h.day === d));
  const text = (h: Settings["hours"][number]) => (h.closed ? "Closed" : `${clock(h.opensAt)} to ${clock(h.closesAt)}`);
  const runs: { from: number; to: number; text: string }[] = [];
  for (const h of week) {
    const last = runs.at(-1);
    if (last?.text === text(h)) last.to = h.day; else runs.push({ from: h.day, to: h.day, text: text(h) });
  }
  return (
    <dl className="grid gap-2">
      {runs.map((r) => (
        <div key={r.from} className="flex flex-wrap justify-between gap-x-6">
          <dt>{r.from === r.to ? days[r.from] : `${days[r.from]} to ${days[r.to]}`}</dt><dd className="font-semibold tabular-nums">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Footer({ s }: { s: Settings }) {
  const social = [["Instagram", s.instagramUrl], ["Facebook", s.facebookUrl], ["TikTok", s.tiktokUrl]].filter((x): x is [string, string] => Boolean(x[1]));
  const columns = [
    ["Order", [["/menu", "Full menu"], ["/offers", "Offers"], ["/dastarkhwan", "Dastarkhwan"], ["/chai", "How chai is made"], ["/cart", "Cart"], ["/account/orders", "Track an order"]]],
    ["Restaurant", [["/reserve", "Book a table"], ["/about", "About"], ["/locations", "Locations"], ["/contact", "Contact"], ["/faq", "Questions"], ["/privacy", "Privacy"], ["/credits", "Photo credits"]]],
  ] as const;
  return (
    <footer className="no-print mt-auto bg-ink text-white">
      <Drip className="text-steel" />
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.6fr]">
        <div>
          <Logo name={s.name} logoUrl={s.logoUrl} />
          <p lang="ur" dir="rtl" className="urdu mt-3 w-fit text-2xl">{s.nameUrdu}</p>
          <address className="mt-6 grid gap-1 not-italic">
            <span>{s.address}</span>
            <a className="link w-fit py-1" href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>
            <a className="link w-fit py-1" href={`mailto:${s.email}`}>{s.email}</a>
          </address>
        </div>
        {columns.map(([title, list]) => (
          <nav key={title} aria-label={title}>
            <h2 className="font-bold">{title}</h2>
            <ul className="mt-2">{list.map(([href, text]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-white/80 hover:text-white hover:underline">{text}</Link></li>)}</ul>
          </nav>
        ))}
        <div>
          <h2 className="mb-2 font-bold">Opening hours</h2>
          <Hours hours={s.hours} />
          {social.length > 0 && <p className="mt-5 flex gap-4">{social.map(([text, href]) => <a key={text} href={href} className="link py-1" rel="noreferrer" target="_blank">{text}</a>)}</p>}
        </div>
      </div>
      <p aria-hidden="true" className="display overflow-hidden text-center text-[12.5vw] leading-none whitespace-nowrap text-glow">{s.name}</p>
      <p className="wrap border-t border-white/20 py-5 text-sm text-white/75">© {new Date().getFullYear()} {s.name}. Prices are in {s.currency}.</p>
    </footer>
  );
}
